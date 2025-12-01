const historyModel = require('../models/historyModel');

// ============ SEARCH HISTORY ============

exports.logSearchQuery = async (req, res) => {
    const { searchQuery, resultCount } = req.body;
    const userId = req.user.id;

    if (!searchQuery) {
        return res.status(200).json({ message: "Không có từ khóa để lưu." });
    }

    try {
        await historyModel.logSearchQuery(userId, searchQuery, resultCount);

        res.status(201).json({ 
            message: "Lịch sử tìm kiếm đã được ghi lại.",
            searchQuery,
            resultCount: resultCount || 0
        });

    } catch (error) {
        console.error('Error logging search query:', error);
        res.status(500).json({ 
            error: 'Lỗi server nội bộ khi ghi lại lịch sử tìm kiếm.' 
        });
    }
};

exports.getSearchHistory = async (req, res) => {
    const userId = req.user.id;
    
    try {
        const history = await historyModel.getSearchHistory(userId);

        res.status(200).json({
            message: "Lấy lịch sử tìm kiếm thành công",
            count: history.length,
            data: history
        });

    } catch (error) {
        console.error('Error fetching search history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn lịch sử tìm kiếm.' });
    }
};

exports.clearSearchHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        await historyModel.clearSearchHistory(userId);

        res.status(200).json({ message: "Đã xóa toàn bộ lịch sử tìm kiếm." });

    } catch (error) {
        console.error('Error clearing search history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa lịch sử tìm kiếm.' });
    }
};

exports.deleteSearchQuery = async (req, res) => {
    const userId = req.user.id;
    const searchId = req.params.searchId;

    try {
        const deleted = await historyModel.deleteSearchQuery(userId, searchId);

        if (!deleted) {
            return res.status(404).json({ error: "Không tìm thấy mục lịch sử để xóa." });
        }

        res.status(200).json({ message: `Đã xóa mục lịch sử ${searchId}.` });

    } catch (error) {
        console.error('Error deleting specific search history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa lịch sử tìm kiếm.' });
    }
};

// ============ BROWSING HISTORY ============

exports.logBrowsingActivity = async (req, res) => {
    const { bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
        return res.status(400).json({ error: "Thiếu Book ID." });
    }

    try {
        await historyModel.logBrowsingActivity(userId, bookId);

        res.status(201).json({ message: "Lịch sử duyệt web đã được ghi lại." });

    } catch (error) {
        console.error('Error logging browsing activity:', error);
        
        // Xử lý lỗi FK nếu Book ID không tồn tại
        if (error.errno === 1452) {
            return res.status(404).json({ error: "Book ID không hợp lệ." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi ghi lại lịch sử duyệt web.' });
    }
};

exports.getBrowsingHistory = async (req, res) => {
    const userId = req.user.id;
    const { limit = 50, offset = 0 } = req.query;

    try {
        const history = await historyModel.getBrowsingHistory(userId, limit, offset);

        res.status(200).json(history);

    } catch (error) {
        console.error('Error fetching browsing history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn lịch sử duyệt web.' });
    }
};

exports.clearBrowsingHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        const deletedCount = await historyModel.countBrowsingHistory(userId);

        if (deletedCount === 0) {
            return res.status(200).json({ 
                message: "Không có lịch sử duyệt web để xóa.",
                deletedCount: 0
            });
        }

        await historyModel.clearBrowsingHistory(userId);

        res.status(200).json({ 
            message: "Đã xóa toàn bộ lịch sử duyệt web.",
            deletedCount: deletedCount
        });

    } catch (error) {
        console.error('Error clearing browsing history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa lịch sử duyệt web.' });
    }
};

exports.deleteBrowsingRecord = async (req, res) => {
    const { browsingId } = req.params;
    const userId = req.user.id;

    try {
        const deleted = await historyModel.deleteBrowsingRecord(browsingId, userId);

        if (!deleted) {
            return res.status(404).json({ error: "Không tìm thấy lịch sử duyệt web hoặc không có quyền xóa." });
        }

        res.status(200).json({ 
            message: "Đã xóa lịch sử duyệt web.",
            browsingId: browsingId
        });

    } catch (error) {
        console.error('Error deleting browsing record:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa lịch sử duyệt web.' });
    }
};