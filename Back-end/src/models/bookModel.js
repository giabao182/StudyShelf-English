const db = require('../config/db');
const { adjustStock } = require('../services/stockService');

// Lấy tất cả sách (có search)
const getAllBooks = async (search) => {
    let sql = `
        SELECT 
            B.*, 
            P.Name AS Publisher_Name, 
            C.Name AS Collection_Name,
            GROUP_CONCAT(DISTINCT Cat.Name SEPARATOR ', ') AS Categories,
            GROUP_CONCAT(DISTINCT CONCAT(A.First_name, ' ', A.Last_name) SEPARATOR ', ') AS Authors
        FROM Book B
        LEFT JOIN Publisher P ON B.PID = P.Publisher_ID
        LEFT JOIN Collection C ON B.CID = C.Collection_ID
        LEFT JOIN Book_Category BC ON B.Book_ID = BC.Book_ID
        LEFT JOIN Category Cat ON BC.Category_ID = Cat.Category_ID
        LEFT JOIN Book_Author BA ON B.Book_ID = BA.Book_ID
        LEFT JOIN Author A ON BA.Author_ID = A.Author_ID
    `;

    const params = [];

    if (search && search.trim() !== "") {
        sql += `
            WHERE B.Title LIKE ?
            OR B.ISBN LIKE ?
            OR Cat.Name LIKE ?
            OR CONCAT(A.First_name, ' ', A.Last_name) LIKE ?
        `;
        const keyword = `%${search}%`;
        params.push(keyword, keyword, keyword, keyword);
    }

    sql += `
        GROUP BY B.Book_ID
        ORDER BY B.Book_ID DESC
    `;

    const [rows] = await db.query(sql, params);
    return rows;
};

// Lấy chi tiết một sách
const getBookDetail = async (bookId) => {
    const [rows] = await db.query('CALL sp_GetBookDetail(?)', [bookId]);
    return rows[0];
};

// Tạo sách mới
const createBook = async (connection, bookData) => {
    const { title, isbn, stock_quantity, price, publication_date, pid, cid, cover_url } = bookData;
    
    await connection.query(
        `INSERT INTO Book 
        (Title, ISBN, Stock_quantity, Price, Publication_date, PID, CID, Cover_URL) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, isbn, stock_quantity, price, publication_date, pid, cid, cover_url]
    );
};

// Lấy Book_ID theo ISBN
const getBookIdByISBN = async (connection, isbn) => {
    const [bookResult] = await connection.query(
        "SELECT Book_ID FROM Book WHERE ISBN = ?", 
        [isbn]
    );
    return bookResult.length > 0 ? bookResult[0].Book_ID : null;
};

// Thêm tác giả vào sách
const addAuthorsToBook = async (connection, bookId, authors) => {
    const authorPromises = authors.map(authorId => {
        return connection.query(
            "INSERT INTO Book_Author (Book_ID, Author_ID) VALUES (?, ?)",
            [bookId, authorId]
        );
    });
    await Promise.all(authorPromises);
};

// Cập nhật thông tin sách
const updateBookInfo = async (connection, bookId, updateData) => {
    const {
        title,
        isbn,
        stock_quantity,
        expected_stock_quantity,
        price,
        publication_date,
        pid,
        cid,
        cover_url,
    } = updateData;
    
    const updateFields = [];
    const updateValues = [];

    if (stock_quantity !== undefined) {
        const requestedStock = typeof stock_quantity === 'number'
            ? stock_quantity
            : typeof stock_quantity === 'string' && stock_quantity.trim() !== ''
                ? Number(stock_quantity)
                : undefined;
        const expectedStock = typeof expected_stock_quantity === 'number'
            ? expected_stock_quantity
            : typeof expected_stock_quantity === 'string' && expected_stock_quantity.trim() !== ''
                ? Number(expected_stock_quantity)
                : undefined;
        if (
            !Number.isSafeInteger(requestedStock)
            || requestedStock < 0
            || requestedStock > 2147483647
            || !Number.isSafeInteger(expectedStock)
            || expectedStock < 0
            || expectedStock > 2147483647
        ) {
            const error = new Error('Stock and expected stock must be non-negative integers.');
            error.code = 'INVALID_STOCK_VALUE';
            throw error;
        }

        const [books] = await connection.query(
            'SELECT Stock_quantity FROM Book WHERE Book_ID = ? FOR UPDATE',
            [bookId]
        );
        if (books.length === 0) {
            const error = new Error(`Book ${bookId} was not found.`);
            error.code = 'BOOK_NOT_FOUND';
            throw error;
        }

        if (Number(books[0].Stock_quantity) !== expectedStock) {
            const error = new Error('Stock changed since the edit form was loaded.');
            error.code = 'STOCK_CHANGED';
            throw error;
        }

        const stockDelta = requestedStock - Number(books[0].Stock_quantity);
        if (stockDelta !== 0) {
            await adjustStock(bookId, stockDelta, {
                connection,
                reason: 'admin_book_update',
            });
        }
    }

    if (title !== undefined) { updateFields.push('Title = ?'); updateValues.push(title); }
    if (isbn !== undefined) { updateFields.push('ISBN = ?'); updateValues.push(isbn); }
    if (price !== undefined) { updateFields.push('Price = ?'); updateValues.push(price); }
    if (publication_date !== undefined) { updateFields.push('Publication_date = ?'); updateValues.push(publication_date); }
    if (pid !== undefined) { updateFields.push('PID = ?'); updateValues.push(pid); }
    if (cid !== undefined) { updateFields.push('CID = ?'); updateValues.push(cid); }
    if (cover_url !== undefined) { updateFields.push('Cover_URL = ?'); updateValues.push(cover_url); }

    if (updateFields.length > 0) {
        const sql = `UPDATE Book SET ${updateFields.join(', ')} WHERE Book_ID = ?`;
        updateValues.push(bookId);
        await connection.query(sql, updateValues);
    }
};

// Xóa tất cả tác giả của sách
const deleteBookAuthors = async (connection, bookId) => {
    await connection.query("DELETE FROM Book_Author WHERE Book_ID = ?", [bookId]);
};

// Xóa tất cả dữ liệu liên quan đến sách
const deleteBookRelatedData = async (connection, bookId) => {
    await connection.query("DELETE FROM Book_Author WHERE Book_ID = ?", [bookId]);
    await connection.query("DELETE FROM Book_Category WHERE Book_ID = ?", [bookId]);
    await connection.query("DELETE FROM Review WHERE Book_ID = ?", [bookId]);
    await connection.query("DELETE FROM Cart_Item WHERE Book_ID = ?", [bookId]);
    await connection.query("DELETE FROM Order_Detail WHERE Book_ID = ?", [bookId]); 
    await connection.query("DELETE FROM Book_Wishlist WHERE Book_ID = ?", [bookId]);
};

// Xóa sách
const deleteBook = async (connection, bookId) => {
    const [result] = await connection.query("DELETE FROM Book WHERE Book_ID = ?", [bookId]);
    return result.affectedRows > 0;
};

module.exports = {
    getAllBooks,
    getBookDetail,
    createBook,
    getBookIdByISBN,
    addAuthorsToBook,
    updateBookInfo,
    deleteBookAuthors,
    deleteBookRelatedData,
    deleteBook
};