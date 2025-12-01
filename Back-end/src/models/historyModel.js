const db = require('../config/db');

// ============ SEARCH HISTORY ============

// Lưu lịch sử tìm kiếm
const logSearchQuery = async (userId, searchQuery, resultCount) => {
    const sql = `
        INSERT INTO Search_History (Buyer_ID, Search_query, Result_count) 
        VALUES (?, ?, ?)
    `;
    await db.query(sql, [userId, searchQuery, resultCount || 0]);
};

// Lấy lịch sử tìm kiếm
const getSearchHistory = async (userId) => {
    const sql = `SELECT 
                    Search_ID, 
                    Buyer_ID, 
                    Search_query, 
                    Search_date, 
                    Result_count 
                 FROM Search_History 
                 WHERE Buyer_ID = ? 
                 ORDER BY Search_date DESC`;
    
    const [history] = await db.query(sql, [userId]);
    return history;
};

// Xóa toàn bộ lịch sử tìm kiếm
const clearSearchHistory = async (userId) => {
    const sql = "DELETE FROM Search_History WHERE Buyer_ID = ?";
    await db.query(sql, [userId]);
};

// Xóa 1 mục lịch sử tìm kiếm
const deleteSearchQuery = async (userId, searchId) => {
    const sql = "DELETE FROM Search_History WHERE Buyer_ID = ? AND Search_ID = ?";
    const [result] = await db.query(sql, [userId, searchId]);
    return result.affectedRows > 0;
};

// ============ BROWSING HISTORY ============

// Lưu lịch sử duyệt web
const logBrowsingActivity = async (userId, bookId) => {
    const sql = "INSERT INTO Browsing_History (Buyer_ID, Book_ID) VALUES (?, ?)";
    await db.query(sql, [userId, bookId]);
};

// Lấy lịch sử duyệt web
const getBrowsingHistory = async (userId, limit, offset) => {
    const sql = `
        SELECT 
            BH.Browsing_ID, 
            BH.Buyer_ID, 
            BH.Book_ID, 
            BH.View_date,
            B.Title, 
            B.Price,
            B.ISBN,
            B.Stock_quantity
        FROM Browsing_History BH
        JOIN Book B ON BH.Book_ID = B.Book_ID
        WHERE BH.Buyer_ID = ?
        ORDER BY BH.View_date DESC
        LIMIT ? OFFSET ?
    `;
    
    const [history] = await db.query(sql, [userId, parseInt(limit), parseInt(offset)]);
    return history;
};

// Đếm số lượng lịch sử duyệt web
const countBrowsingHistory = async (userId) => {
    const sql = "SELECT COUNT(*) as total FROM Browsing_History WHERE Buyer_ID = ?";
    const [result] = await db.query(sql, [userId]);
    return result[0].total;
};

// Xóa toàn bộ lịch sử duyệt web
const clearBrowsingHistory = async (userId) => {
    const sql = "DELETE FROM Browsing_History WHERE Buyer_ID = ?";
    await db.query(sql, [userId]);
};

// Xóa 1 record lịch sử duyệt web
const deleteBrowsingRecord = async (browsingId, userId) => {
    const sql = "DELETE FROM Browsing_History WHERE Browsing_ID = ? AND Buyer_ID = ?";
    const [result] = await db.query(sql, [browsingId, userId]);
    return result.affectedRows > 0;
};

module.exports = {
    // Search History
    logSearchQuery,
    getSearchHistory,
    clearSearchHistory,
    deleteSearchQuery,
    
    // Browsing History
    logBrowsingActivity,
    getBrowsingHistory,
    countBrowsingHistory,
    clearBrowsingHistory,
    deleteBrowsingRecord
};