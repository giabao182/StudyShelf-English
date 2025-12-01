const bcrypt = require('bcrypt');
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your-secret-key';

// Tìm user theo username hoặc email
const findUserByUsernameOrEmail = async (identifier) => {
    const [user] = await db.query(
        'SELECT User_ID, Encrypted_password, First_name FROM User WHERE Username = ? OR Email = ?',
        [identifier, identifier]
    );
    return user.length > 0 ? user[0] : null;
};

// Kiểm tra user có phải admin không
const checkIsAdmin = async (userId) => {
    const [adminCheck] = await db.query(
        'SELECT User_ID FROM Administrator WHERE User_ID = ?',
        [userId]
    );
    return adminCheck.length > 0;
};

// So sánh mật khẩu
const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

// Tạo JWT token
const generateToken = (userId, isAdmin) => {
    return jwt.sign({ id: userId, isAdmin: isAdmin }, JWT_SECRET, { expiresIn: '1h' });
};

// Kiểm tra username hoặc email đã tồn tại
const checkUserExists = async (connection, username, email) => {
    const [existingUser] = await connection.query(
        "SELECT * FROM User WHERE Username = ? OR Email = ?",
        [username, email]
    );
    return existingUser.length > 0;
};

// Mã hóa mật khẩu
const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

// Tạo user mới
const createUser = async (connection, username, first_name, last_name, email, hash) => {
    await connection.query(
        "INSERT INTO User (Username, First_name, Last_name, Email, Encrypted_password) VALUES (?, ?, ?, ?, ?)",
        [username, first_name, last_name, email, hash]
    );
};

// Lấy User_ID sau khi tạo
const getUserIdByUsername = async (connection, username) => {
    const [newUser] = await connection.query(
        "SELECT User_ID FROM User WHERE Username = ?",
        [username]
    );
    return newUser[0].User_ID;
};

// Tạo buyer
const createBuyer = async (connection, userId) => {
    await connection.query(
        "INSERT INTO Buyer (User_ID) VALUES (?)",
        [userId]
    );
};

// Lấy profile user
const getUserProfile = async (userId) => {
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
    return userResult.length > 0 ? userResult[0] : null;
};

// Lấy số điện thoại
const getUserPhones = async (userId) => {
    const [phoneResults] = await db.query(
        'SELECT Phone_number FROM User_Phone WHERE User_ID = ?',
        [userId]
    );
    return phoneResults.map(p => p.Phone_number);
};

// Tìm user theo username VÀ email
const findUserByUsernameAndEmail = async (username, email) => {
    const [userResult] = await db.query(
        'SELECT User_ID FROM User WHERE Username = ? AND Email = ?',
        [username, email]
    );
    return userResult.length > 0 ? userResult[0] : null;
};

// Verify JWT token
const verifyToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};

// Cập nhật mật khẩu
const updateUserPassword = async (userId, hashedPassword) => {
    const [result] = await db.query(
        "UPDATE User SET Encrypted_password = ? WHERE User_ID = ?",
        [hashedPassword, userId]
    );
    return result.affectedRows > 0;
};

module.exports = {
    findUserByUsernameOrEmail,
    checkIsAdmin,
    comparePassword,
    generateToken,
    checkUserExists,
    hashPassword,
    createUser,
    getUserIdByUsername,
    createBuyer,
    getUserProfile,
    getUserPhones,
    findUserByUsernameAndEmail,
    verifyToken,
    updateUserPassword
};