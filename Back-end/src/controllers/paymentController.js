const db = require('../config/db'); 

exports.createPaymentRecord = async (req, res) => {
    // 1. Lấy thông tin cần thiết từ req.body
    const { orderId, paymentMethod, amount, payStatus } = req.body;
    let connection; 

    // 2. KIỂM TRA ĐẦU VÀO
    if (!orderId || !paymentMethod || !amount || !payStatus) {
        return res.status(400).json({ error: "Thiếu Order ID, phương thức hoặc số tiền." });
    }
    
    try {
        // 3. Bắt đầu giao dịch (Transaction)
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 4. INSERT VÀO BẢNG PAYMENT
        // Pay_Status thường là 'success' khi Admin ghi nhận
        await connection.query(
            "INSERT INTO Payment (Payment_method, Amount, Pay_Status) VALUES (?, ?, ?)",
            [paymentMethod, amount, payStatus]
        );
        
        // 5. LẤY LẠI PAYMENT_ID VỪA TẠO
        const [paymentResult] = await connection.query(
            "SELECT Payment_ID FROM Payment ORDER BY Date DESC LIMIT 1"
        );
        
        if (paymentResult.length === 0) {
            await connection.rollback();
            return res.status(500).json({ error: "Lỗi hệ thống khi lấy ID Thanh toán." });
        }
        const paymentId = paymentResult[0].Payment_ID;

        // 6. TẠO LIÊN KẾT (Order_Payment)
        await connection.query(
            'INSERT INTO Order_Payment (Order_ID, Payment_ID) VALUES (?, ?)',
            [orderId, paymentId]
        );
        
        // 7. Cập nhật trạng thái Order (Nếu thanh toán thành công)
        if (payStatus === 'success') {
            await connection.query(
                "UPDATE `Order` SET Status = 'confirmed' WHERE Order_ID = ?",
                [orderId]
            );
        }

        // 8. COMMIT
        await connection.commit();
        res.status(201).json({ message: "Ghi nhận thanh toán thành công và cập nhật trạng thái đơn hàng!", paymentId: paymentId });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating payment record:', error);
        res.status(500).json({ error: 'Lỗi giao dịch tạo bản ghi thanh toán nội bộ.' });
    } finally {
        if (connection) connection.release();
    }
};