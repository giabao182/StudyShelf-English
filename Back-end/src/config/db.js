const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({ 
    host: '127.0.0.1', 
    user: 'root',
    // Đã ẩn mật khẩu cứng. Code sẽ lấy mật khẩu từ file .env
    password: process.env.DB_PASSWORD, 
    database: 'BookHubVN',
    port: 3306, // Mặc định là 3306. Chỉ đổi thành 3001 nếu bạn chắc chắn MySQL server đang chạy ở port 3001.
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