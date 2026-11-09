const bcrypt = require('bcrypt');
const db = require('../config/db');
const { createAccessToken, createPasswordResetToken, verifyPasswordResetToken } = require('../services/tokenService');
const crypto = require('crypto');
const emailService = require('../services/emailService');

// In-memory store for password reset OTPs (15 min TTL)
const passwordResets = new Map();
// In-memory store for consumed reset tokens to prevent token replay attacks
const consumedResetTokens = new Map();

function isTokenConsumed(token) {
    const exp = consumedResetTokens.get(token);
    if (!exp) return false;
    if (Date.now() > exp) {
        consumedResetTokens.delete(token);
        return false;
    }
    return true;
}

function markTokenConsumed(token, expSeconds) {
    const expiresAt = expSeconds ? expSeconds * 1000 : Date.now() + 15 * 60 * 1000;
    consumedResetTokens.set(token, expiresAt);
}

function unmarkTokenConsumed(token) {
    if (token) {
        consumedResetTokens.delete(token);
    }
}

function maskEmail(email) {
    if (!email || typeof email !== 'string' || !email.includes('@')) return email;
    const [name, domain] = email.split('@');
    if (name.length <= 2) {
        return `${name[0]}*@${domain}`;
    }
    return `${name[0]}${'*'.repeat(Math.min(name.length - 2, 5))}${name.slice(-1)}@${domain}`;
}

const login = async (req, res) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({
            code: 'INVALID_INPUT',
            error: 'Username và password là bắt buộc; password tối đa 72 byte.',
        });
    }

    try {
        const [user] = await db.query('SELECT User_ID, Encrypted_password, First_name FROM User WHERE Username = ? OR Email = ?', [username, username]);

        if (user.length > 0) {
            const passwordMatch = await bcrypt.compare(password, user[0].Encrypted_password);

            if (passwordMatch) {
                const userId = user[0].User_ID;

                const [adminCheck] = await db.query('SELECT User_ID FROM Administrator WHERE User_ID = ?', [userId]);
                const isAdmin = adminCheck.length > 0;
                const token = createAccessToken(userId, isAdmin);
                
                res.status(200).json({ 
                    token: token,
                    isAdmin: isAdmin,
                    name: user[0].First_name
                });

            } else {
                res.status(401).json({ error: 'Invalid username or password' });
            }
        } else {
            res.status(401).json({ error: 'Invalid username or password' });
        }
    } catch (error) {
        console.error('Error logging in:', error);
        if (error.code === 'JWT_SECRET_CONFIGURATION') {
            return res.status(500).json({ code: 'CONFIGURATION_ERROR', error: error.message });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

const register = async (req, res) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const first_name = typeof body.first_name === 'string' ? body.first_name.trim() : '';
    const last_name = typeof body.last_name === 'string' ? body.last_name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (
        username.length === 0
        || username.length > 50
        || first_name.length === 0
        || first_name.length > 50
        || last_name.length === 0
        || last_name.length > 50
        || email.length > 100
        || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || Buffer.byteLength(password, 'utf8') < 8
        || Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            code: 'INVALID_INPUT',
            error: 'Thông tin đăng ký không hợp lệ; mật khẩu cần từ 8 đến 72 byte.',
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        const [existingUser] = await connection.query(
            'SELECT User_ID FROM User WHERE Username = ? OR Email = ?',
            [username, email]
        );
        if (existingUser.length > 0) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(409).json({
                code: 'ACCOUNT_ALREADY_EXISTS',
                error: 'Username hoặc Email đã tồn tại!',
            });
        }

        const hash = await bcrypt.hash(password, 10);

        await connection.query(
            "INSERT INTO User (Username, First_name, Last_name, Email, Encrypted_password) VALUES (?, ?, ?, ?, ?)",
            [username, first_name, last_name, email, hash]
        );

        const [newUser] = await connection.query("SELECT User_ID FROM User WHERE Username = ?", [username]);
        const newUserId = newUser[0].User_ID;

        await connection.query(
            "INSERT INTO Buyer (User_ID) VALUES (?)",
            [newUserId]
        );

        await connection.commit();
        transactionStarted = false;
        
        res.status(201).json({ message: "Đăng ký thành công! Tài khoản và Giỏ hàng đã được tạo." });

    } catch (err) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Error rolling back registration:', rollbackError);
            }
        }
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                code: 'ACCOUNT_ALREADY_EXISTS',
                error: 'Username hoặc Email đã tồn tại!',
            });
        }
        console.error("Lỗi đăng ký:", err);
        res.status(500).json({ error: "Lỗi server nội bộ." });
    } finally {
        if (connection) connection.release();
    }
};

const getProfile = async (req, res) => {
    const userId = req.user.id; 

    try {
        // 1. [QUERY 1] Lấy thông tin cơ bản của User VÀ Buyer (JOIN)
        const [userResult] = await db.query(
            `SELECT 
                U.User_ID, U.Username, U.First_name, U.Last_name, U.Email, U.Street, U.City, U.Country,
                B.Loyalty_point, B.Cart_ID, B.Status AS Buyer_Status, B.Created_date AS Buyer_Created_date,
                (CASE WHEN A.User_ID IS NOT NULL THEN 1 ELSE 0 END) AS isAdmin
            FROM User U
            LEFT JOIN Buyer B ON U.User_ID = B.User_ID  
            LEFT JOIN Administrator A ON U.User_ID = A.User_ID
            WHERE U.User_ID = ?`, 
            [userId]
        );

        if (userResult.length === 0) {
            return res.status(404).json({ error: "Không tìm thấy hồ sơ người dùng." });
        }
        
        const user = userResult[0];

        // 2. [QUERY 2] Lấy danh sách số điện thoại từ bảng User_Phone
        const [phoneResults] = await db.query(
            'SELECT Phone_number FROM User_Phone WHERE User_ID = ?', 
            [userId]
        );

        // 3. Kết hợp kết quả (sử dụng Spread Operator)
        const phoneNumbers = phoneResults.map(p => p.Phone_number);

        // 4. Trả về đối tượng JSON hoàn chỉnh
        res.status(200).json({
            ...user, 
            isAdmin: !!user.isAdmin, // Chuyển đổi 1/0 thành true/false cho chắc chắn
            phones: phoneNumbers 
        });

    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn hồ sơ.' });
    }
};

const passwordRecoveryUnavailable = (req, res) => {
    return res.status(410).json({
        code: 'PASSWORD_RECOVERY_UNAVAILABLE',
        error: 'Khôi phục mật khẩu chưa khả dụng vì hệ thống chưa xác minh email.',
    });
};

const forgotPassword = async (req, res) => {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const identifier = typeof body.email === 'string' ? body.email.trim() : (typeof body.identifier === 'string' ? body.identifier.trim() : '');

        if (!identifier) {
            return res.status(400).json({ error: 'Vui lòng cung cấp địa chỉ email hoặc tên đăng nhập.' });
        }

        const [users] = await db.query(
            'SELECT User_ID, TRIM(Username) AS Username, TRIM(Email) AS Email, First_name FROM User WHERE TRIM(Email) = ? OR TRIM(Username) = ? LIMIT 1',
            [identifier, identifier]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Không tìm thấy tài khoản với thông tin đã cung cấp.' });
        }

        const user = users[0];
        const userEmail = (user.Email || '').trim();
        if (!userEmail) {
            return res.status(400).json({ error: 'Tài khoản chưa được cấu hình địa chỉ Gmail/Email.' });
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        const token = createPasswordResetToken(user.User_ID);
        const expiresAt = Date.now() + 15 * 60 * 1000;

        const resetData = {
            userId: user.User_ID,
            email: userEmail,
            username: user.Username,
            otp,
            token,
            expiresAt,
            attempts: 0
        };

        passwordResets.set(userEmail.toLowerCase(), resetData);
        if (user.Username) {
            passwordResets.set(user.Username.toLowerCase(), resetData);
        }

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const resetLink = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

        await emailService.sendPasswordResetEmail({
            to: userEmail,
            username: user.First_name || user.Username,
            otp,
            resetLink
        });

        const hasRealEmailConfig = Boolean(
            (process.env.GMAIL_USER && process.env.GMAIL_PASS) ||
            (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
        );

        return res.status(200).json({
            success: true,
            message: hasRealEmailConfig
                ? 'Mã xác thực OTP đã được gửi đến email liên kết của bạn qua Gmail.'
                : 'Mã xác thực OTP đã được kích hoạt thành công (Hệ thống đang chạy chế độ phát triển nội bộ).',
            email: userEmail,
            maskedEmail: maskEmail(userEmail),
            isSimulated: !hasRealEmailConfig
        });
    } catch (error) {
        console.error('Error in forgotPassword:', error);
        return res.status(500).json({ error: 'Lỗi server khi xử lý yêu cầu gửi mã khôi phục.' });
    }
};

const verifyResetCode = async (req, res) => {
    try {
        const { email, otp } = req.body || {};
        if (!email || !otp) {
            return res.status(400).json({ error: 'Email và mã OTP là bắt buộc.' });
        }

        const key = String(email).trim().toLowerCase();
        const record = passwordResets.get(key);

        if (!record) {
            return res.status(400).json({ error: 'Mã OTP không chính xác hoặc đã hết hạn.' });
        }

        if (Date.now() > record.expiresAt) {
            passwordResets.delete(key);
            if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
            if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
            return res.status(400).json({ error: 'Mã OTP đã hết hiệu lực (15 phút). Vui lòng yêu cầu mã mới.' });
        }

        if (record.attempts >= 5) {
            passwordResets.delete(key);
            if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
            if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
            return res.status(429).json({ error: 'Bạn đã nhập sai mã OTP quá số lần cho phép (tối đa 5 lần). Vui lòng yêu cầu mã mới.' });
        }

        if (record.otp !== String(otp).trim()) {
            record.attempts = (record.attempts || 0) + 1;
            if (record.attempts >= 5) {
                passwordResets.delete(key);
                if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
                if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
                return res.status(429).json({ error: 'Bạn đã nhập sai mã OTP quá số lần cho phép (tối đa 5 lần). Vui lòng yêu cầu mã mới.' });
            }
            return res.status(400).json({ error: `Mã OTP không chính xác. Bạn còn ${5 - record.attempts} lần thử.` });
        }

        return res.status(200).json({
            success: true,
            token: record.token,
            message: 'Xác thực mã OTP thành công.'
        });
    } catch (error) {
        console.error('Error verifying reset code:', error);
        return res.status(500).json({ error: 'Lỗi server khi xác minh mã OTP.' });
    }
};

const resetPassword = async (req, res) => {
    let token = null;
    let matchedOtpRecord = null;
    let otpKey = null;

    try {
        const body = req.body || {};
        token = body.token;
        const email = body.email;
        const otp = body.otp;
        const newPassword = body.newPassword;

        if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        }
        if (Buffer.byteLength(newPassword, 'utf8') > 72) {
            return res.status(400).json({ error: 'Mật khẩu quá dài (tối đa 72 byte).' });
        }

        let userId = null;
        let tokenPayload = null;

        if (token) {
            if (isTokenConsumed(token)) {
                return res.status(400).json({ error: 'Mã token khôi phục đã được sử dụng hoặc đã hết hạn.' });
            }
            try {
                tokenPayload = verifyPasswordResetToken(token);
                userId = tokenPayload.id;
            } catch (err) {
                return res.status(400).json({ error: 'Mã token khôi phục không hợp lệ hoặc đã hết hạn.' });
            }
            // Check-and-Set: Claim token ngay lập tức TRƯỚC khi gọi await bcrypt.hash để chống race condition
            markTokenConsumed(token, tokenPayload?.exp);
        } else if (email && otp) {
            otpKey = String(email).trim().toLowerCase();
            const record = passwordResets.get(otpKey);
            if (!record) {
                return res.status(400).json({ error: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
            }
            if (Date.now() > record.expiresAt) {
                passwordResets.delete(otpKey);
                if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
                if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
                return res.status(400).json({ error: 'Mã OTP đã hết hiệu lực. Vui lòng yêu cầu mã mới.' });
            }
            if (record.attempts >= 5) {
                passwordResets.delete(otpKey);
                if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
                if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
                return res.status(429).json({ error: 'Bạn đã nhập sai mã OTP quá số lần cho phép (tối đa 5 lần). Vui lòng yêu cầu mã mới.' });
            }
            if (record.otp !== String(otp).trim()) {
                record.attempts = (record.attempts || 0) + 1;
                if (record.attempts >= 5) {
                    passwordResets.delete(otpKey);
                    if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
                    if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
                    return res.status(429).json({ error: 'Bạn đã nhập sai mã OTP quá số lần cho phép (tối đa 5 lần). Vui lòng yêu cầu mã mới.' });
                }
                return res.status(400).json({ error: `Mã OTP không chính xác. Bạn còn ${5 - record.attempts} lần thử.` });
            }
            userId = record.userId;
            matchedOtpRecord = record;
            // Xóa ngay lập tức trước khi await để tránh race condition
            passwordResets.delete(otpKey);
            if (record.email) passwordResets.delete(String(record.email).trim().toLowerCase());
            if (record.username) passwordResets.delete(String(record.username).trim().toLowerCase());
            if (record.token) markTokenConsumed(record.token, Math.floor(record.expiresAt / 1000));
        } else {
            return res.status(400).json({ error: 'Cần cung cấp token hoặc mã OTP cùng email để đổi mật khẩu.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE User SET Encrypted_password = ? WHERE User_ID = ?', [hashedPassword, userId]);

        if (token) {
            // Vô hiệu hóa mọi OTP đang chờ của người dùng này
            for (const [k, v] of passwordResets.entries()) {
                if (v.userId === userId) {
                    passwordResets.delete(k);
                }
            }
        } else if (matchedOtpRecord) {
            if (email) {
                passwordResets.delete(String(email).trim().toLowerCase());
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Đặt lại mật khẩu thành công! Bây giờ bạn có thể đăng nhập bằng mật khẩu mới.'
        });
    } catch (error) {
        // Nếu hashing hoặc DB query thất bại, giải phóng claim để người dùng có thể thử lại
        if (token) {
            unmarkTokenConsumed(token);
        }
        if (matchedOtpRecord && otpKey) {
            passwordResets.set(otpKey, matchedOtpRecord);
        }
        console.error('Error resetting password:', error);
        return res.status(500).json({ error: 'Lỗi server khi cập nhật mật khẩu.' });
    }
};

const contactSupport = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body || {};
        if (!email || !message) {
            return res.status(400).json({ error: 'Email và nội dung tin nhắn là bắt buộc.' });
        }

        await emailService.sendSupportEmail({
            name: name || 'Khách hàng',
            fromEmail: email,
            subject: subject || 'Yêu cầu hỗ trợ từ StudyShelf English',
            message
        });

        return res.status(200).json({
            success: true,
            message: 'Tin nhắn hỗ trợ của bạn đã được gửi thành công. Chúng tôi sẽ phản hồi qua Gmail sớm nhất!'
        });
    } catch (error) {
        console.error('Error sending support email:', error);
        return res.status(500).json({ error: 'Lỗi server khi gửi yêu cầu hỗ trợ.' });
    }
};

module.exports = {
    login,
    register,
    getProfile,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    contactSupport,
    passwordRecoveryUnavailable
};