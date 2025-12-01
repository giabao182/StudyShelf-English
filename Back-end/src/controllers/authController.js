const bcrypt = require('bcrypt');
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your-secret-key';

const login = async (req, res) => {
    const { username, password } = req.body; // Hoặc email

    try {
        // 1. Tìm User (Đảm bảo chữ hoa/thường khớp với DB: User, Username)
        const [user] = await db.query('SELECT User_ID, Encrypted_password, First_name FROM User WHERE Username = ? OR Email = ?', [username, username]);

        if (user.length > 0) {
            // 2. So sánh mật khẩu
            const passwordMatch = await bcrypt.compare(password, user[0].Encrypted_password);

            if (passwordMatch) {
                const userId = user[0].User_ID;

                // 3. [NEW STEP] Kiểm tra xem User có phải là Admin không
                const [adminCheck] = await db.query('SELECT User_ID FROM Administrator WHERE User_ID = ?', [userId]);
                const isAdmin = adminCheck.length > 0; // True nếu tìm thấy record trong bảng Administrator

                // 4. Ký Token và trả về flag isAdmin
                const token = jwt.sign({ id: userId, isAdmin: isAdmin }, JWT_SECRET, { expiresIn: '1h' });
                
                res.status(200).json({ 
                    token: token,
                    isAdmin: isAdmin, // <-- THÔNG TIN MỚI CHO FRONTEND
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
        res.status(500).json({ error: 'Internal server error' });
    }
};

const register = async (req, res) => {
    const { username, first_name, last_name, email, password } = req.body;
    let connection;

    try {
        // 1. Lấy một kết nối từ Pool để bắt đầu giao dịch
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 2. Kiểm tra trùng lặp (User hoặc Email)
        const [existingUser] = await connection.query("SELECT * FROM User WHERE Username = ? OR Email = ?", [username, email]);
        if (existingUser.length > 0) {
            connection.release(); // Trả kết nối
            return res.status(409).json({ error: "Username hoặc Email đã tồn tại!" });
        }

        // 3. Mã hóa mật khẩu
        const hash = await bcrypt.hash(password, 10);

        // 4. INSERT vào bảng USER (Trigger trg_User_ID sẽ tự sinh ID)
        await connection.query(
            "INSERT INTO User (Username, First_name, Last_name, Email, Encrypted_password) VALUES (?, ?, ?, ?, ?)",
            [username, first_name, last_name, email, hash]
        );

        // 5. LẤY LẠI USER_ID VỪA TẠO
        // (Vì ID sinh bằng Trigger nên result.insertId sẽ trả về 0, ta phải query lại)
        const [newUser] = await connection.query("SELECT User_ID FROM User WHERE Username = ?", [username]);
        const newUserId = newUser[0].User_ID;

        // 6. INSERT vào bảng BUYER (Trigger trg_Buyer_Insert sẽ tự sinh Cart_ID và điền Default)
        // Ta chỉ cần truyền User_ID vào là đủ
        await connection.query(
            "INSERT INTO Buyer (User_ID) VALUES (?)",
            [newUserId]
        );

        // 7. COMMIT GIAO DỊCH (Lưu tất cả thay đổi)
        await connection.commit();
        
        res.status(201).json({ message: "Đăng ký thành công! Tài khoản và Giỏ hàng đã được tạo." });

    } catch (err) {
        // Nếu có lỗi, hoàn tác tất cả (Xóa User vừa tạo nếu Buyer lỗi)
        if (connection) await connection.rollback();
        console.error("Lỗi đăng ký:", err);
        res.status(500).json({ error: "Lỗi server nội bộ." });
    } finally {
        // Luôn giải phóng kết nối về Pool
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

const forgotPassword = async (req, res) => {
    const { username, email } = req.body;

    if (!username || !email) {
        return res.status(400).json({ error: "Vui lòng nhập cả Username và Email." });
    }

    try {
        // Kiểm tra xem có user nào khớp cả Username VÀ Email không
        const [userResult] = await db.query(
            'SELECT User_ID FROM User WHERE Username = ? AND Email = ?', 
            [username, email]
        );

        if (userResult.length === 0) {
            // QUAN TRỌNG: Trả về 404 để Frontend biết là Sai thông tin -> chặn chuyển trang
            return res.status(404).json({ error: "Tên tài khoản hoặc Email không chính xác!" });
        }

        const userId = userResult[0].User_ID;

        // Tạo Token
        const resetToken = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '1h' });

        // Trả về thành công (200 OK)
        res.status(200).json({ 
            message: "Thông tin chính xác! Đang chuyển hướng...",
            resetToken: resetToken 
        });

    } catch (error) {
        console.error('Error in forgot password:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ.' });
    }
};

const resetPassword = async (req, res) => {
    const { resetToken, newPassword } = req.body;
    // 1. KIỂM TRA ĐẦU VÀO
    if (!resetToken || !newPassword) {
        return res.status(400).json({ error: "Thiếu Token hoặc Mật khẩu mới." });
    }

    try {
        // 2. GIẢI MÃ VÀ XÁC MINH TOKEN (Kiểm tra chữ ký và hết hạn)
        const decoded = jwt.verify(resetToken, JWT_SECRET);
        const userId = decoded.id; // Lấy User ID từ Token

        // 3. MÃ HÓA MẬT KHẨU MỚI
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // 4. CẬP NHẬT DATABASE
        const sql = "UPDATE User SET Encrypted_password = ? WHERE User_ID = ?";
        const [result] = await db.query(sql, [hashedPassword, userId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy người dùng để cập nhật." });
        }

        // 5. PHẢN HỒI THÀNH CÔNG
        res.status(200).json({ message: "Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại." });

    } catch (error) {
        // Xử lý lỗi Token hết hạn (TokenExpiredError) hoặc sai chữ ký (JsonWebTokenError)
        if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: "Token khôi phục không hợp lệ hoặc đã hết hạn." });
        }
        console.error('Error during password reset:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi đặt lại mật khẩu.' });
    }
};

module.exports = { login, register, getProfile, forgotPassword, resetPassword };