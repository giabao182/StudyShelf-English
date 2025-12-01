const db = require('../config/db');

// Lấy tất cả wishlists của user (sử dụng stored procedure)
const getUserWishlists = async (userId) => {
    const [rows] = await db.query('CALL get_user_wishlists(?)', [userId]);
    return rows[0]; // rows[0] chứa result set từ procedure
};

// Thêm sách vào wishlist (sử dụng stored procedure)
const addBookToWishlist = async (userId, bookId, wishlistId) => {
    // Gọi stored procedure với OUT parameters
    await db.query(
        'CALL add_book_to_wishlist(?, ?, ?, @out_wishlist_id, @out_status, @out_message)',
        [userId, bookId, wishlistId || null]
    );

    // Lấy giá trị OUT parameters
    const [outParams] = await db.query(
        'SELECT @out_wishlist_id as wishlistId, @out_status as status, @out_message as message'
    );

    return outParams[0];
};

// Xóa sách khỏi wishlist (sử dụng stored procedure)
const removeBookFromWishlist = async (userId, wishlistId, bookId) => {
    // Gọi stored procedure
    await db.query(
        'CALL remove_book_from_wishlist(?, ?, ?, @out_status, @out_message)',
        [userId, wishlistId, bookId]
    );

    // Lấy giá trị OUT parameters
    const [outParams] = await db.query(
        'SELECT @out_status as status, @out_message as message'
    );

    return outParams[0];
};

// Kiểm tra book có trong wishlist không (sử dụng function)
const isBookInWishlist = async (wishlistId, bookId) => {
    const [result] = await db.query(
        'SELECT is_book_in_wishlist(?, ?) as exists',
        [wishlistId, bookId]
    );
    return result[0].exists === 1;
};

// Đếm số sách trong wishlist (sử dụng function)
const countBooksInWishlist = async (wishlistId) => {
    const [result] = await db.query(
        'SELECT count_books_in_wishlist(?) as count',
        [wishlistId]
    );
    return result[0].count;
};

// Tạo wishlist mới
const createNamedWishlist = async (userId, name, description) => {
    const sql = "INSERT INTO Wishlist (Name, Description, Buyer_ID) VALUES (?, ?, ?)";
    await db.query(sql, [name, description, userId]);
};

// Cập nhật wishlist
const updateWishlist = async (wishlistId, userId, name, description) => {
    const sql = `
        UPDATE Wishlist W
        JOIN Buyer B ON W.Buyer_ID = B.User_ID
        SET W.Name = ?, W.Description = ?, W.Last_updated = NOW()
        WHERE W.Wishlist_ID = ? AND B.User_ID = ?
    `;
    const [result] = await db.query(sql, [name, description, wishlistId, userId]);
    return result.affectedRows > 0;
};

// Kiểm tra quyền sở hữu wishlist
const checkWishlistOwnership = async (connection, wishlistId, userId) => {
    const [ownerCheck] = await connection.query(
        "SELECT * FROM Wishlist WHERE Wishlist_ID = ? AND Buyer_ID = ?",
        [wishlistId, userId]
    );
    return ownerCheck.length > 0;
};

// Xóa các sách trong wishlist
const deleteWishlistBooks = async (connection, wishlistId) => {
    await connection.query("DELETE FROM Book_Wishlist WHERE Wishlist_ID = ?", [wishlistId]);
};

// Xóa wishlist
const deleteWishlist = async (connection, wishlistId) => {
    await connection.query("DELETE FROM Wishlist WHERE Wishlist_ID = ?", [wishlistId]);
};

module.exports = {
    getUserWishlists,
    addBookToWishlist,
    removeBookFromWishlist,
    isBookInWishlist,
    countBooksInWishlist,
    createNamedWishlist,
    updateWishlist,
    checkWishlistOwnership,
    deleteWishlistBooks,
    deleteWishlist
};