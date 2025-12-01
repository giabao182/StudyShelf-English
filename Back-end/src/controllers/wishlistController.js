const db = require('../config/db');
const wishlistModel = require('../models/wishlistModel');

exports.getWishlist = async (req, res) => {
    const userId = req.user.id;

    try {
        const data = await wishlistModel.getUserWishlists(userId);

        // Nhóm sách theo Wishlist
        const wishlists = [];
        const wishlistMap = new Map();

        data.forEach(row => {
            // Nếu chưa có wishlist này trong Map
            if (!wishlistMap.has(row.Wishlist_ID)) {
                const wishlist = {
                    Wishlist_ID: row.Wishlist_ID,
                    Wishlist_Name: row.Wishlist_Name,
                    Books: []
                };
                wishlistMap.set(row.Wishlist_ID, wishlist);
                wishlists.push(wishlist);
            }

            // Thêm sách vào wishlist (nếu có sách)
            if (row.Book_ID) {
                wishlistMap.get(row.Wishlist_ID).Books.push({
                    Book_ID: row.Book_ID,
                    Title: row.Title,
                    Price: row.Price,
                    Publisher_Name: row.Publisher_Name
                });
            }
        });

        res.status(200).json(wishlists);

    } catch (error) {
        console.error('Error fetching wishlist:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn wishlist.' });
    }
};

exports.addToWishlist = async (req, res) => {
    const { bookId, wishlistId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
        return res.status(400).json({ error: "Thiếu Book ID." });
    }

    try {
        const result = await wishlistModel.addBookToWishlist(userId, bookId, wishlistId);
        const { wishlistId: targetWishlistId, status, message } = result;

        // Xử lý response dựa trên status
        if (status === 'ERROR') {
            return res.status(404).json({ error: message });
        }
        
        if (status === 'FORBIDDEN') {
            return res.status(403).json({ error: message });
        }
        
        if (status === 'EXISTS') {
            return res.status(200).json({ message: message });
        }
        
        if (status === 'SUCCESS') {
            return res.status(201).json({ 
                message: message,
                wishlistId: targetWishlistId 
            });
        }

    } catch (error) {
        console.error('Error adding to wishlist:', error);
        
        if (error.errno === 1452) {
            return res.status(404).json({ error: "Book ID không tồn tại." });
        }

        res.status(500).json({ error: 'Lỗi server nội bộ.' });
    }
};

exports.removeFromWishlist = async (req, res) => {
    const { wishlistId, bookId } = req.params;
    const userId = req.user.id;

    try {
        const result = await wishlistModel.removeBookFromWishlist(userId, wishlistId, bookId);
        const { status, message } = result;

        // Xử lý response dựa trên status
        if (status === 'FORBIDDEN') {
            return res.status(403).json({ error: message });
        }
        
        if (status === 'NOT_FOUND') {
            return res.status(404).json({ error: message });
        }
        
        if (status === 'SUCCESS') {
            return res.status(200).json({ message: message });
        }

    } catch (error) {
        console.error('Error removing from wishlist:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ.' });
    }
};

// Helper functions
exports.checkBookInWishlist = async (wishlistId, bookId) => {
    try {
        return await wishlistModel.isBookInWishlist(wishlistId, bookId);
    } catch (error) {
        console.error('Error checking book in wishlist:', error);
        return false;
    }
};

exports.getBookCountInWishlist = async (wishlistId) => {
    try {
        return await wishlistModel.countBooksInWishlist(wishlistId);
    } catch (error) {
        console.error('Error counting books in wishlist:', error);
        return 0;
    }
};

exports.createNamedWishlist = async (req, res) => {
    const { name, description } = req.body;
    const userId = req.user.id;

    // Kiểm tra dữ liệu bắt buộc
    if (!name) {
        return res.status(400).json({ error: "Tên Wishlist là bắt buộc." });
    }

    try {
        await wishlistModel.createNamedWishlist(userId, name, description);

        res.status(201).json({ message: `Đã tạo Wishlist '${name}' thành công!` });

    } catch (error) {
        console.error('Error creating named wishlist:', error);
        
        // Xử lý lỗi trùng lặp
        if (error.errno === 1062) {
            return res.status(409).json({ error: "Tên Wishlist này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi tạo Wishlist.' });
    }
};

exports.updateWishlist = async (req, res) => {
    const wishlistId = req.params.id;
    const userId = req.user.id;
    const { name, description } = req.body;

    try {
        // Kiểm tra tên không được rỗng
        if (!name) {
            return res.status(400).json({ error: "Tên Wishlist không được để trống." });
        }
        
        const updated = await wishlistModel.updateWishlist(wishlistId, userId, name, description);

        if (!updated) {
            return res.status(404).json({ error: "Không tìm thấy Wishlist để cập nhật." });
        }

        res.status(200).json({ message: "Cập nhật Wishlist thành công!" });

    } catch (error) {
        console.error('Error updating wishlist:', error);
        if (error.errno === 1062) {
            return res.status(409).json({ error: "Tên Wishlist này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật Wishlist.' });
    }
};

exports.deleteWishlist = async (req, res) => {
    const wishlistId = req.params.wishlistId;
    const userId = req.user.id;
    let connection;

    try {
        // Bắt đầu transaction
        connection = await db.getConnection();
        await connection.beginTransaction();
        
        // Kiểm tra quyền sở hữu
        const isOwner = await wishlistModel.checkWishlistOwnership(connection, wishlistId, userId);

        if (!isOwner) {
            await connection.rollback();
            return res.status(404).json({ error: "Không tìm thấy Wishlist này hoặc bạn không có quyền xóa." });
        }

        // Xóa các sách trong wishlist
        await wishlistModel.deleteWishlistBooks(connection, wishlistId);

        // Xóa wishlist
        await wishlistModel.deleteWishlist(connection, wishlistId);

        // Commit
        await connection.commit();
        res.status(200).json({ message: "Đã xóa toàn bộ Wishlist thành công!" });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting entire wishlist:', error);
        res.status(500).json({ error: 'Lỗi giao dịch xóa Wishlist nội bộ.' });
    } finally {
        if (connection) connection.release();
    }
};