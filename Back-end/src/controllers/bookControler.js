const db = require('../config/db'); // (Đảm bảo đường dẫn đúng)
const { adjustStock } = require('../services/stockService');

// 1. Thêm từ khóa 'async' vào trước hàm
exports.getAllBooks = async (req, res) => {
    const { search } = req.query;

    try {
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

        // Nếu có search → thêm WHERE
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

        // Group luôn phải đúng thứ tự
        sql += `
            GROUP BY B.Book_ID
            ORDER BY B.Book_ID DESC
        `;

        const [rows] = await db.query(sql, params);

        // Xử lý Categories + Authors về dạng mảng
        const data = rows.map(book => ({
            ...book,
            Categories: book.Categories ? book.Categories.split(', ') : [],
            Authors: book.Authors ? book.Authors.split(', ') : []
        }));

        res.status(200).json(data);

    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: "Lỗi server" });
    }
};


exports.getOneBook = async (req, res) => {
    const bookId = req.params.id; // 'BOK033'

    try {
        // Gọi stored procedure
        const [rows] = await db.query('CALL sp_GetBookDetail(?)', [bookId]);
        
        const book = rows[0];

        if (book.length > 0) {
            res.status(200).json(book[0]);
        } else {
            res.status(404).json({ error: 'Book not found' });
        }
    } catch (error) {
        console.error('Error getting book detail:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.createBook = async (req, res) => {
    // Lấy tất cả thông tin cần thiết, bao gồm cả mảng Authors và Cover_URL
    // [Lưu ý: Frontend cần gửi authors dưới dạng mảng các Author_ID, ví dụ: ["AUT001", "AUT002"]]
    const { 
        title, 
        isbn, 
        stock_quantity, 
        price, 
        publication_date, 
        pid, 
        cid, 
        authors, 
        cover_url  // Thêm trường Cover_URL
    } = req.body;
    
    let connection;

    // 1. KIỂM TRA ĐẦU VÀO BẮT BUỘC
    if (!title || !isbn || !price || !pid || !cid || !Array.isArray(authors) || authors.length === 0) {
        return res.status(400).json({ 
            error: "Thiếu các trường bắt buộc (Title, ISBN, Price, PublisherID, CollectionID, và danh sách Authors)." 
        });
    }

    try {
        // 2. BẮT ĐẦU GIAO DỊCH (Transaction)
        connection = await db.getConnection(); 
        await connection.beginTransaction();

        // 3. INSERT VÀO BẢNG BOOK (Sử dụng Trigger để sinh Book_ID, bao gồm Cover_URL)
        await connection.query(
            `INSERT INTO Book 
            (Title, ISBN, Stock_quantity, Price, Publication_date, PID, CID, Cover_URL) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, isbn, stock_quantity, price, publication_date, pid, cid, cover_url]
        );

        // 4. LẤY LẠI ID SÁCH VỪA TẠO (Dựa vào ISBN - UNIQUE KEY)
        const [bookResult] = await connection.query(
            "SELECT Book_ID FROM Book WHERE ISBN = ?", 
            [isbn]
        );
        
        if (bookResult.length === 0) {
             await connection.rollback();
             return res.status(500).json({ error: 'Không lấy được ID sách vừa tạo.' });
        }
        const bookId = bookResult[0].Book_ID; 

        // 5. INSERT VÀO BẢNG TRUNG GIAN (Book_Author)
        const authorPromises = authors.map(authorId => {
            return connection.query(
                "INSERT INTO Book_Author (Book_ID, Author_ID) VALUES (?, ?)",
                [bookId, authorId]
            );
        });
        await Promise.all(authorPromises);

        // 6. KẾT THÚC VÀ COMMIT
        await connection.commit();
        res.status(201).json({ 
            message: "Tạo sách thành công và đã liên kết tác giả!", 
            bookId: bookId,
            cover_url: cover_url || null  // Trả về Cover_URL để frontend biết
        });

    } catch (error) {
        if (connection) await connection.rollback(); // ROLLBACK nếu có lỗi
        console.error('Error during Create Book Transaction:', error);
        
        // Xử lý lỗi trùng ISBN (UNIQUE KEY)
        if (error.errno === 1062) {
             return res.status(409).json({ error: "Sách với mã ISBN này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi tạo sách.' });
    } finally {
        if (connection) connection.release(); // Luôn giải phóng kết nối
    }
};

exports.updateBook = async (req, res) => {
    const bookId = req.params.id;
    // Lấy thêm mảng 'authors' từ req.body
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
        authors,
    } = req.body;

    let connection;

    const requestedStock = typeof stock_quantity === 'number'
        ? stock_quantity
        : typeof stock_quantity === 'string' && stock_quantity.trim() !== ''
            ? Number(stock_quantity)
            : undefined;
    if (
        stock_quantity !== undefined
        && (!Number.isSafeInteger(requestedStock) || requestedStock < 0 || requestedStock > 2147483647)
    ) {
        return res.status(400).json({ error: 'Tồn kho phải là số nguyên không âm trong giới hạn cho phép.' });
    }
    const expectedStock = typeof expected_stock_quantity === 'number'
        ? expected_stock_quantity
        : typeof expected_stock_quantity === 'string' && expected_stock_quantity.trim() !== ''
            ? Number(expected_stock_quantity)
            : undefined;
    if (
        stock_quantity !== undefined
        && (!Number.isSafeInteger(expectedStock) || expectedStock < 0 || expectedStock > 2147483647)
    ) {
        return res.status(400).json({ error: 'Thiếu tồn kho hiện tại để kiểm tra xung đột cập nhật.' });
    }

    try {
        // 1. BẮT ĐẦU GIAO DỊCH
        connection = await db.getConnection();
        await connection.beginTransaction();

        // --- PHẦN 1: CẬP NHẬT BẢNG BOOK ---
        const updateFields = [];
        const updateValues = [];

        if (stock_quantity !== undefined) {
            const [books] = await connection.query(
                'SELECT Stock_quantity FROM Book WHERE Book_ID = ? FOR UPDATE',
                [bookId]
            );
            if (books.length === 0) {
                await connection.rollback();
                return res.status(404).json({ error: 'Không tìm thấy sách để cập nhật.' });
            }

            if (Number(books[0].Stock_quantity) !== expectedStock) {
                await connection.rollback();
                return res.status(409).json({
                    code: 'STOCK_CHANGED',
                    error: 'Tồn kho đã thay đổi. Tải lại dữ liệu trước khi lưu chỉnh sửa.',
                });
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

        // Chỉ chạy lệnh UPDATE nếu có trường thay đổi
        if (updateFields.length > 0) {
            const sql = `UPDATE Book SET ${updateFields.join(', ')} WHERE Book_ID = ?`;
            updateValues.push(bookId);
            await connection.query(sql, updateValues);
        }

        // --- PHẦN 2: CẬP NHẬT TÁC GIẢ (BẢNG BOOK_AUTHOR) ---
        // Chỉ xử lý nếu người dùng có gửi mảng authors lên (kể cả mảng rỗng để xóa hết)
        if (authors && Array.isArray(authors)) {
            // B1: Xóa tất cả tác giả cũ của sách này
            await connection.query("DELETE FROM Book_Author WHERE Book_ID = ?", [bookId]);

            // B2: Thêm lại danh sách tác giả mới
            if (authors.length > 0) {
                const authorPromises = authors.map(authorId => {
                    return connection.query(
                        "INSERT INTO Book_Author (Book_ID, Author_ID) VALUES (?, ?)",
                        [bookId, authorId]
                    );
                });
                await Promise.all(authorPromises);
            }
        }

        // 3. COMMIT GIAO DỊCH
        await connection.commit();
        res.status(200).json({ message: "Cập nhật sách và thông tin tác giả thành công!" });

    } catch (error) {
        if (connection) await connection.rollback(); // ROLLBACK nếu lỗi
        console.error('Error updating book:', error);
        
        if (error.code === 'INSUFFICIENT_STOCK') {
            return res.status(409).json({ error: 'Không thể giảm tồn kho xuống dưới số lượng đã được bán.' });
        }
        if (error.code === 'STOCK_CHANGED') {
            return res.status(409).json({
                code: error.code,
                error: 'Tồn kho đã thay đổi. Tải lại dữ liệu trước khi lưu chỉnh sửa.',
            });
        }
        if (error.errno === 1062) {
             return res.status(409).json({ error: "Mã ISBN này đã được sử dụng." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật sách.' });
    } finally {
        if (connection) connection.release();
    }
};

exports.deleteBook = async (req, res) => {
    const bookId = req.params.id;
    let connection;

    try {
        // 1. BẮT ĐẦU TRANSACTION
        connection = await db.getConnection(); 
        await connection.beginTransaction();

        console.log(`Starting deletion process for Book: ${bookId}`);

        // 2. XÓA CÁC BẢNG LIÊN QUAN (CHILD TABLES)
        // Thứ tự không quan trọng vì tất cả đều là child của Book
        
        // 2.1. Xóa Book_Author (Many-to-Many)
        await connection.query("DELETE FROM Book_Author WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Book_Author entries`);

        // 2.2. Xóa Book_Category (Many-to-Many)
        await connection.query("DELETE FROM Book_Category WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Book_Category entries`);

        // 2.3. Xóa Book_Wishlist (Many-to-Many)
        await connection.query("DELETE FROM Book_Wishlist WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Book_Wishlist entries`);

        // 2.4. Xóa Review
        await connection.query("DELETE FROM Review WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Review entries`);

        // 2.5. Xóa Cart_Item
        await connection.query("DELETE FROM Cart_Item WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Cart_Item entries`);

        // 2.6. Xóa Order_Detail
        await connection.query("DELETE FROM Order_Detail WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Order_Detail entries`);

        // 2.7. Xóa Browsing_History (THIẾU BẢNG NÀY!)
        await connection.query("DELETE FROM Browsing_History WHERE Book_ID = ?", [bookId]);
        console.log(`Deleted Browsing_History entries`);

        // 3. XÓA BOOK (PARENT TABLE)
        const [result] = await connection.query("DELETE FROM Book WHERE Book_ID = ?", [bookId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: "Không tìm thấy Sách để xóa." });
        }

        console.log(`Successfully deleted Book: ${bookId}`);

        // 4. COMMIT TRANSACTION
        await connection.commit();
        res.status(200).json({ 
            message: "Xóa sách và tất cả dữ liệu liên kết thành công!",
            bookId: bookId 
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error during DELETE Book Transaction:', error);
        res.status(500).json({ 
            error: 'Lỗi giao dịch xóa sách nội bộ.',
            details: error.message 
        });
    } finally {
        if (connection) connection.release();
    }
};