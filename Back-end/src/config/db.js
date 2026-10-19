const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({ 
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    // Đã ẩn mật khẩu cứng. Code sẽ lấy mật khẩu từ file .env
    password: process.env.DB_PASSWORD, 
    database: process.env.DB_NAME || 'BookHubVN',
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true, 
    connectionLimit: 10, 
    queueLimit: 0 
});

// Thêm đoạn này để kiểm tra kết nối ngay khi chạy server
pool.getConnection()
    .then(conn => {
        console.log("✅ Database connected successfully!");
        conn.release();
    })
    .catch(err => {
        console.error("❌ Database connection failed:", err.message);
        console.error("💡 Gợi ý: Kiểm tra lại mật khẩu trong file .env hoặc port MySQL.");
    });

module.exports = pool;
