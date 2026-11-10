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
    queueLimit: 0,
    charset: 'utf8mb4'
});

module.exports = pool;
