const db = require('../config/db'); 

// ===================================
// CREATE REVIEW (Không check duplicate - cho phép đánh giá nhiều lần)
// ===================================
exports.createReview = async (req, res) => {
    const { bookId, rating, content } = req.body;
    const buyerId = req.user.id;

    console.log('=== CREATE REVIEW ===');
    console.log('Book ID:', bookId);
    console.log('Buyer ID:', buyerId);
    console.log('Rating:', rating);

    // 1. Kiểm tra dữ liệu bắt buộc 
    if (!bookId || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Thiếu Book ID hoặc Rating không hợp lệ (phải từ 1-5)." });
    }

    try {
        // 2. INSERT review mới (không check duplicate)
        const sql = "INSERT INTO Review (Book_ID, Buyer_ID, Rating, Review_content) VALUES (?, ?, ?, ?)"; 
        const values = [bookId, buyerId, rating, content]; 

        const [result] = await db.query(sql, values);

        console.log('Review created successfully, ID:', result.insertId);

        res.status(201).json({ message: "Đánh giá đã được tạo thành công!" });

    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi tạo đánh giá.' });
    }
};

// ===================================
// GET BOOK REVIEWS
// ===================================
exports.getBookReviews = async (req, res) => {
    const bookId = req.params.bookId;
    
    console.log('=== GET REVIEWS ===');
    console.log('Book ID:', bookId);

    try {
        const sql = `
            SELECT 
                R.Review_ID, 
                R.Review_content, 
                R.Rating, 
                R.Date_created, 
                R.Buyer_ID,
                U.First_name, 
                U.Last_name
            FROM Review R
            JOIN User U ON R.Buyer_ID = U.User_ID
            WHERE R.Book_ID = ?
            ORDER BY R.Date_created DESC
        `;
        
        const [reviews] = await db.query(sql, [bookId]);

        console.log('Found reviews:', reviews.length);

        res.status(200).json(reviews);

    } catch (error) {
        console.error('Error fetching book reviews:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn đánh giá.' });
    }
};

// ===================================
// DELETE REVIEW - FIXED VERSION
// ===================================
exports.deleteReview = async (req, res) => {
    const reviewId = req.params.reviewId;
    const userId = req.user.id;

    try {
        const [result] = await db.query(
            "DELETE FROM Review WHERE Review_ID = ? AND Buyer_ID = ?",
            [reviewId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy đánh giá hoặc bạn không có quyền xóa." });
        }

        return res.status(200).json({ message: "Xóa đánh giá thành công!" });

    } catch (error) {
        console.error('Error deleting review:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa đánh giá.' });
    }
};