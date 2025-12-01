const authorModel = require('../models/authorModel');

exports.getAllAuthors = async (req, res) => {
    try {
        // Lấy tất cả tác giả từ model
        const authors = await authorModel.getAllAuthors();

        res.status(200).json(authors);

    } catch (error) {
        console.error('Error fetching authors:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn tác giả.' });
    }
};