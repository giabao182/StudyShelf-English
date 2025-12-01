const db = require('../config/db');

// Lấy tất cả tác giả
const getAllAuthors = async () => {
    const sql = "SELECT * FROM Author ORDER BY First_name ASC";
    const [authors] = await db.query(sql);
    return authors;
};

module.exports = {
    getAllAuthors
};