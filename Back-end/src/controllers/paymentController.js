const db = require('../config/db');

exports.createPaymentRecord = async (req, res) => {
    const { orderId, paymentMethod, amount, payStatus } = req.body || {};
    if (!orderId) {
        return res.status(400).json({ error: "Thiếu Order ID." });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Kiểm tra xem đã có Order_Payment cho Order_ID này chưa
        const [existing] = await connection.query(
            "SELECT Payment_ID FROM Order_Payment WHERE Order_ID = ?",
            [orderId]
        );

        if (existing.length > 0) {
            // Đã được tạo tự động bởi placeOrder -> cập nhật paymentMethod hoặc status nếu có
            if (paymentMethod || payStatus) {
                await connection.query(
                    "UPDATE Payment SET Payment_method = COALESCE(?, Payment_method), Pay_Status = COALESCE(?, Pay_Status) WHERE Payment_ID = ?",
                    [paymentMethod || null, payStatus || null, existing[0].Payment_ID]
                );
            }
            await connection.commit();
            return res.status(200).json({ message: "Bản ghi thanh toán đã sẵn sàng.", paymentId: existing[0].Payment_ID });
        }

        // Nếu chưa có, tạo mới
        const method = paymentMethod || 'COD';
        const st = payStatus || (method === 'COD' ? 'pending' : 'success');
        const amt = Number(amount) || 0;

        await connection.query(
            "INSERT INTO Payment (Payment_method, Amount, Pay_Status, Date) VALUES (?, ?, ?, NOW())",
            [method, amt, st]
        );

        const [[curPay]] = await connection.query("SELECT Payment_ID FROM Payment ORDER BY Payment_ID DESC LIMIT 1");
        const paymentId = curPay?.Payment_ID;

        if (paymentId) {
            await connection.query(
                "INSERT INTO Order_Payment (Order_ID, Payment_ID) VALUES (?, ?)",
                [orderId, paymentId]
            );
        }

        await connection.commit();
        return res.status(201).json({ message: "Ghi nhận thanh toán thành công!", paymentId });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating payment record:', error);
        return res.status(500).json({ error: 'Lỗi ghi nhận thanh toán.' });
    } finally {
        if (connection) connection.release();
    }
};

exports.legacyPaymentUnavailable = exports.createPaymentRecord;
