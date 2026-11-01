const bcrypt = require('bcrypt');
const db = require('../config/db');
const { createAccessToken } = require('../services/tokenService');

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

module.exports = { login, register, getProfile, passwordRecoveryUnavailable };