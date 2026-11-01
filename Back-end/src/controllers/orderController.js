const db = require('../config/db');

exports.legacyCheckoutUnavailable = (req, res) => {
    return res.status(410).json({
        code: 'LEGACY_CHECKOUT_UNAVAILABLE',
        error: 'Đặt hàng cũ đã được tắt; vui lòng sử dụng checkout có quote và kiểm tra trạng thái mới.',
    });
};

exports.getAdminOrderOverview = async (req, res) => {
    try {
        const sql = `
            SELECT 
                O.Order_ID, 
                O.Order_date,
                O.Status AS Order_Status,
                O.Buyer_ID,
                -- Lấy thông tin người mua
                CONCAT(U.Last_name, ' ', U.First_name) AS Customer_Name,
                U.Email,
                
                -- Thông tin thanh toán & vận chuyển
                P.Amount AS Total_Paid,
                P.Payment_method,
                P.Pay_Status,
                S.Ship_Status,
                S.Address AS Shipping_Address,
                S.Logistic_partner,
                S.Tracking_num
            FROM \`Order\` O
            JOIN User U ON O.Buyer_ID = U.User_ID
            LEFT JOIN Order_Payment OP ON O.Order_ID = OP.Order_ID
            LEFT JOIN Payment P ON OP.Payment_ID = P.Payment_ID
            LEFT JOIN Order_Shipping OS ON O.Order_ID = OS.Order_ID
            LEFT JOIN Shipping S ON OS.Shipping_ID = S.Shipping_ID
            
            ORDER BY O.Order_date DESC
        `;

        const [orders] = await db.query(sql);
        res.status(200).json(orders);

    } catch (error) {
        console.error('Error fetching admin orders:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy danh sách đơn hàng.' });
    }
};

exports.updateOrder = async (req, res) => {
    const orderId = req.params.orderId || req.params.id;
    const status = req.body?.status;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'canceled'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Status không hợp lệ." });
    }

    try {
        const [result] = await db.query(
            "UPDATE `Order` SET Status = ? WHERE Order_ID = ?",
            [status, orderId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
        }

        return res.status(200).json({ message: "Cập nhật đơn hàng thành công!" });

    } catch (error) {
        console.error('Error updating order:', error);
        return res.status(500).json({ error: 'Lỗi server khi cập nhật đơn hàng.' });
    }
};

exports.deleteOrderByAdmin = async (req, res) => {
    const orderId = req.params.id;
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Lấy ID của Shipping và Payment liên quan trước khi xóa liên kết
        const [shippingLinks] = await connection.query("SELECT Shipping_ID FROM Order_Shipping WHERE Order_ID = ?", [orderId]);
        const [paymentLinks] = await connection.query("SELECT Payment_ID FROM Order_Payment WHERE Order_ID = ?", [orderId]);

        // 2. Xóa các bảng liên kết (Order_...)
        await connection.query("DELETE FROM Order_Detail WHERE Order_ID = ?", [orderId]);
        await connection.query("DELETE FROM Order_Coupon WHERE Order_ID = ?", [orderId]);
        await connection.query("DELETE FROM Order_Payment WHERE Order_ID = ?", [orderId]);
        await connection.query("DELETE FROM Order_Shipping WHERE Order_ID = ?", [orderId]);
        
        // 3. Xóa bản ghi Shipping thực sự (Nếu có)
        if (shippingLinks.length > 0) {
            const shippingIds = shippingLinks.map(row => row.Shipping_ID);
            await connection.query("DELETE FROM Shipping WHERE Shipping_ID IN (?)", [shippingIds]);
        }

        // 4. (Tùy chọn) Xóa bản ghi Payment thực sự (Nếu muốn xóa sạch sành sanh)
        if (paymentLinks.length > 0) {
            const paymentIds = paymentLinks.map(row => row.Payment_ID);
            await connection.query("DELETE FROM Payment WHERE Payment_ID IN (?)", [paymentIds]);
        }
        
        // 5. Xóa bảng chính Order
        const [result] = await connection.query("DELETE FROM `Order` WHERE Order_ID = ?", [orderId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
        }

        await connection.commit();
        res.status(200).json({ message: "Đã xóa đơn hàng và toàn bộ dữ liệu vận chuyển/thanh toán liên quan!" });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting order:', error);
        res.status(500).json({ error: 'Lỗi server khi xóa đơn hàng.' });
    } finally {
        if (connection) connection.release();
    }
};


exports.updateOrderByAdmin = async (req, res) => {
    const orderId = req.params.id || req.params.orderId;
    const status = req.body?.status;

    // 1. Kiểm tra trạng thái hợp lệ (theo ENUM trong Database)
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipping', 'canceled', 'delivered'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ 
            error: "Trạng thái không hợp lệ. Chỉ chấp nhận: " + validStatuses.join(', ') 
        });
    }

    try {
        // 2. Thực hiện Update
        const sql = "UPDATE `Order` SET Status = ? WHERE Order_ID = ?";
        const [result] = await db.query(sql, [status, orderId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy đơn hàng để cập nhật." });
        }

        res.status(200).json({ message: `Đã cập nhật trạng thái đơn hàng ${orderId} thành '${status}'!` });

    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: 'Lỗi server khi cập nhật đơn hàng.' });
    }
};
// Lấy danh sách đơn hàng của user
exports.getOrders = async (req, res) => {
    const userId = req.user.id;

    try {
        // ✅ Bỏ Total_price vì không tồn tại
        const [orders] = await db.query(`
            SELECT 
                Order_ID, Order_date, Status
            FROM \`Order\`
            WHERE Buyer_ID = ?
            ORDER BY Order_date DESC
        `, [userId]);

        res.status(200).json(orders);

    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy danh sách đơn hàng.' });
    }
};

// Lấy chi tiết 1 đơn hàng
exports.getOrderDetail = async (req, res) => {
    const { orderId } = req.params;
    const userId = req.user.id;

    try {
        // 1. Kiểm tra quyền sở hữu đơn hàng
        const [orderCheck] = await db.query(
            "SELECT * FROM `Order` WHERE Order_ID = ? AND Buyer_ID = ?",
            [orderId, userId]
        );

        if (orderCheck.length === 0) {
            return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
        }

        // 2. Lấy chi tiết đơn hàng + thông tin sách đầy đủ
        const [details] = await db.query(`
            SELECT 
                OD.Order_detail_ID,
                OD.Book_ID,
                B.Title,
                B.ISBN,
                B.Publication_date,
                B.Cover_URL,
                OD.Quantity,
                OD.Price,
                (OD.Quantity * OD.Price) AS Subtotal
            FROM Order_Detail OD
            JOIN Book B ON OD.Book_ID = B.Book_ID
            WHERE OD.Order_ID = ?
        `, [orderId]);

        // 3. Tính tổng tiền
        const totalPrice = details.reduce((sum, item) => sum + parseFloat(item.Subtotal), 0);

        res.status(200).json({
            order: {
                Order_ID: orderCheck[0].Order_ID,
                Order_date: orderCheck[0].Order_date,
                Status: orderCheck[0].Status,
                Buyer_ID: orderCheck[0].Buyer_ID,
                Total_price: totalPrice
            },
            items: details
        });

    } catch (error) {
        console.error('Error fetching order detail:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy chi tiết đơn hàng.' });
    }
};

exports.getOrderHistory = async (req, res) => {
    const userId = req.user.id; 

    try {
        // [TRUY VẤN LỊCH SỬ ĐƠN HÀNG - GOM TẤT CẢ STATUS/SHIPPING/PAYMENT]
        const sql = `
            SELECT 
                O.Order_ID, 
                O.Order_date,
                O.Status AS Order_Status,
                
                -- Thông tin thanh toán (Có thể null nếu chưa thanh toán)
                P.Payment_method,
                P.Amount AS Total_Paid,
                P.Pay_Status,
                
                -- Thông tin vận chuyển (Có thể null nếu chưa giao)
                S.Tracking_num,
                S.Ship_Status,
                S.Address AS Shipping_Address,
                S.Logistic_partner

            FROM \`Order\` O
            -- Nối với Payment
            LEFT JOIN Order_Payment OP ON O.Order_ID = OP.Order_ID
            LEFT JOIN Payment P ON OP.Payment_ID = P.Payment_ID
            -- Nối với Shipping
            LEFT JOIN Order_Shipping OS ON O.Order_ID = OS.Order_ID
            LEFT JOIN Shipping S ON OS.Shipping_ID = S.Shipping_ID
            
            -- Lọc theo User ID
            WHERE O.Buyer_ID = ?
            ORDER BY O.Order_date DESC
        `;

        const [history] = await db.query(sql, [userId]);

        res.status(200).json(history);

    } catch (error) {
        console.error('Error fetching user order history:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn lịch sử đơn hàng.' });
    }
};
