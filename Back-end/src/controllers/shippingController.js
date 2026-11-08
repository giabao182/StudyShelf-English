const db = require('../config/db'); 
const orderStateService = require('../services/orderStateService');

exports.createShippingRecord = (req, res) => res.status(410).json({
    code: 'SHIPPING_CREATED_BY_CHECKOUT',
    error: 'Shipping records are created atomically during checkout.',
});

exports.getAllShippingRecords = async (req, res) => {
    try {
        const sql = `
            SELECT S.*, OS.Order_ID, O.Status AS Order_Status
            FROM Shipping S
            LEFT JOIN Order_Shipping OS ON OS.Shipping_ID = S.Shipping_ID
            LEFT JOIN \`Order\` O ON O.Order_ID = OS.Order_ID
            ORDER BY S.Shipping_ID DESC
        `;
        const [records] = await db.query(sql);

        res.status(200).json(records);

    } catch (error) {
        console.error('Error fetching shipping records:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn bản ghi vận chuyển.' });
    }
};

exports.getShippingDetails = async (req, res) => {
    const orderId = req.params.orderId;
    const userId = req.user.id; // Lấy Buyer_ID từ Token (Security Check)

    try {
        const sql = `
            SELECT 
                S.*, 
                O.Buyer_ID, 
                O.Order_date,
                O.Status AS Order_Status 
            FROM \`Order\` O
            JOIN Order_Shipping OS ON O.Order_ID = OS.Order_ID
            JOIN Shipping S ON OS.Shipping_ID = S.Shipping_ID
            
            -- [KIỂM TRA BẢO MẬT] Đảm bảo Order này thuộc về User đang đăng nhập
            WHERE O.Order_ID = ? AND O.Buyer_ID = ?
        `;

        const [details] = await db.query(sql, [orderId, userId]);

        if (details.length === 0) {
            return res.status(404).json({ error: "Không tìm thấy đơn hàng hoặc đơn hàng không thuộc về bạn." });
        }

        res.status(200).json(details[0]);

    } catch (error) {
        console.error('Error fetching shipping details:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn chi tiết vận chuyển.' });
    }
};

exports.getUserShippingHistory = async (req, res) => {
    const userId = req.user.id; // Lấy Buyer_ID từ Token

    try {
        // [TRUY VẤN LỊCH SỬ VẬN CHUYỂN]
        const sql = `
            SELECT 
                O.Order_ID, 
                O.Order_date,
                S.Ship_Status, 
                S.Tracking_num,
                S.Address,
                S.Logistic_partner,
                S.Delivery_date
            FROM \`Order\` O
            JOIN Order_Shipping OS ON O.Order_ID = OS.Order_ID
            JOIN Shipping S ON OS.Shipping_ID = S.Shipping_ID
            
            -- Lọc kết quả bằng Buyer_ID từ Token
            WHERE O.Buyer_ID = ?
            ORDER BY O.Order_date DESC
        `;

        const [history] = await db.query(sql, [userId]);

        res.status(200).json(history);

    } catch (error) {
        console.error('Error fetching user shipping history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn lịch sử vận chuyển.' });
    }
};

exports.updateShippingStatus = async (req, res) => {
    try {
        const result = await orderStateService.updateShipping(req.params.id, req.body || {});
        return res.status(200).json(result);
    } catch (error) {
        if (error.errno === 1062) {
            return res.status(409).json({
                code: 'DUPLICATE_TRACKING_NUMBER',
                error: 'Mã vận đơn (Tracking Number) này đã tồn tại.',
            });
        }
        const status = error.status || 500;
        if (status >= 500) console.error('Shipping status update failed:', error.code || error.message);
        return res.status(status).json({
            code: error.code || 'SHIPPING_UPDATE_FAILED',
            error: status >= 500 ? 'Lỗi server khi cập nhật vận chuyển.' : error.message,
        });
    }
};

// --- ADMIN: XÓA VẬN CHUYỂN ---
exports.deleteShipping = async (req, res) => {
    const shippingId = req.params.id;
    let connection;
    let transactionStarted = false;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Kiểm tra xem đã có Order_Shipping cho Order_ID này chưa
        const [existing] = await connection.query(
            "SELECT Shipping_ID FROM Order_Shipping WHERE Order_ID = ?",
            [orderId]
        );
        if (existing.length > 0) {
            await connection.query(
                "UPDATE Shipping SET Address = COALESCE(?, Address), Logistic_partner = COALESCE(?, Logistic_partner) WHERE Shipping_ID = ?",
                [address || null, logisticPartner || null, existing[0].Shipping_ID]
            );
            await connection.commit();
            return res.status(200).json({ message: "Bản ghi vận chuyển đã sẵn sàng.", shippingId: existing[0].Shipping_ID });
        }
        transactionStarted = true;

        await connection.query(
            'DELETE FROM Order_Shipping WHERE Shipping_ID = ?',
            [shippingId]
        );
        const [shipResult] = await connection.query("DELETE FROM Shipping WHERE Shipping_ID = ?", [shippingId]);
        
        if (shipResult.affectedRows === 0) {
            await connection.rollback();
            transactionStarted = false;
            return res.status(404).json({ error: "Không tìm thấy mã vận chuyển này." });
        }

        await connection.commit();
        transactionStarted = false;
        res.status(200).json({ message: "Đã xóa bản ghi vận chuyển; đơn hàng và thanh toán được giữ nguyên." });

    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Error rolling back shipping deletion:', rollbackError);
            }
        }
        console.error('Error deleting shipping:', error);
        res.status(500).json({ error: 'Lỗi xóa vận chuyển.' });
    } finally {
        if (connection) connection.release();
    }
};