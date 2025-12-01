const db = require('../config/db');

// Lấy Cart_ID của user
const getCartIdByUserId = async (userId) => {
    const [buyerResult] = await db.query('SELECT Cart_ID FROM Buyer WHERE User_ID = ?', [userId]);
    return buyerResult.length > 0 ? buyerResult[0].Cart_ID : null;
};

// Lấy giá sách
const getBookPrice = async (bookId) => {
    const [bookResult] = await db.query('SELECT Price FROM Book WHERE Book_ID = ?', [bookId]);
    return bookResult.length > 0 ? bookResult[0].Price : null;
};

// Kiểm tra sản phẩm có trong giỏ chưa
const getCartItem = async (cartId, bookId) => {
    const [itemResult] = await db.query(
        'SELECT Cart_Item_ID, Quantity FROM Cart_Item WHERE Cart_ID = ? AND Book_ID = ?',
        [cartId, bookId]
    );
    return itemResult.length > 0 ? itemResult[0] : null;
};

// Cập nhật số lượng item trong giỏ
const updateCartItemQuantity = async (cartItemId, newQuantity) => {
    await db.query('UPDATE Cart_Item SET Quantity = ? WHERE Cart_Item_ID = ?', 
        [newQuantity, cartItemId]
    );
};

// Thêm item mới vào giỏ
const addNewCartItem = async (cartId, bookId, quantity, price) => {
    await db.query(
        'INSERT INTO Cart_Item (Cart_ID, Book_ID, Quantity, Price, Added_date) VALUES (?, ?, ?, ?, NOW())',
        [cartId, bookId, quantity, price]
    );
};

// Lấy tất cả items trong giỏ
const getCartItems = async (cartId) => {
    const sql = `
        SELECT 
            CI.Cart_Item_ID, 
            CI.Quantity, 
            CI.Price AS Item_Price, 
            B.Title AS Book_Title,
            B.Book_ID
        FROM Cart_Item CI
        LEFT JOIN Book B ON CI.Book_ID = B.Book_ID
        WHERE CI.Cart_ID = ?
    `;
    const [items] = await db.query(sql, [cartId]);
    return items;
};

// Kiểm tra cart item có thuộc về user không
const checkCartItemOwnership = async (itemId, cartId) => {
    const [checkItem] = await db.query(
        'SELECT Cart_Item_ID FROM Cart_Item WHERE Cart_Item_ID = ? AND Cart_ID = ?',
        [itemId, cartId]
    );
    return checkItem.length > 0;
};

// Xóa item khỏi giỏ
const deleteCartItem = async (itemId) => {
    await db.query('DELETE FROM Cart_Item WHERE Cart_Item_ID = ?', [itemId]);
};

module.exports = {
    getCartIdByUserId,
    getBookPrice,
    getCartItem,
    updateCartItemQuantity,
    addNewCartItem,
    getCartItems,
    checkCartItemOwnership,
    deleteCartItem
};