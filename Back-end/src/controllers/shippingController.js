const db = require('../config/db'); 

exports.createShippingRecord = async (req, res) => {
    // 1. Lấy thông tin cần thiết từ req.body
    const { orderId, address, trackingNum, logisticPartner } = req.body;
    let connection; 

    // 2. KIỂM TRA ĐẦU VÀO
    if (!orderId || !address || !trackingNum || !logisticPartner) {
        return res.status(400).json({ error: "Thiếu Order ID, địa chỉ hoặc thông tin vận chuyển." });
    }
    
    try {
        // Bắt đầu giao dịch (Transaction)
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

        // 3. INSERT VÀO BẢNG SHIPPING
        await connection.query(
            "INSERT INTO Shipping (Address, Logistic_partner, Tracking_num, Ship_Status) VALUES (?, ?, ?, 'shipping')",
            [address, logisticPartner, trackingNum]
        );
        
        // Tracking_num is unique after migration 020, so this reads the exact row inserted.
        const [shippingResult] = await connection.query(
            "SELECT Shipping_ID FROM Shipping WHERE Tracking_num = ?",
            [trackingNum]
        );
        
        if (shippingResult.length === 0) {
            await connection.rollback();
            return res.status(500).json({ error: "Lỗi hệ thống khi lấy ID Vận chuyển." });
        }
        const shippingId = shippingResult[0].Shipping_ID;

        // 5. TẠO LIÊN KẾT (Order_Shipping) và cập nhật trạng thái Order
        await connection.query(
            'INSERT INTO Order_Shipping (Order_ID, Shipping_ID) VALUES (?, ?)',
            [orderId, shippingId]
        );
        
        // Cập nhật trạng thái Order
        await connection.query(
            "UPDATE `Order` SET Status = 'confirmed' WHERE Order_ID = ?",
            [orderId]
        );

        // 6. COMMIT
        await connection.commit();
        res.status(201).json({ message: "Tạo bản ghi vận chuyển thành công và cập nhật trạng thái đơn hàng!", shippingId: shippingId });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating shipping record:', error);
        
        if (error.errno === 1062) { // Lỗi trùng Tracking Number (UNIQUE KEY)
             return res.status(409).json({ error: "Mã theo dõi (Tracking Number) đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi giao dịch tạo bản ghi vận chuyển nội bộ.' });
    } finally {
        if (connection) connection.release();
    }
};

exports.getAllShippingRecords = async (req, res) => {
    try {
        // [CÂU LỆNH SQL CỦA BẠN]
        const sql = "SELECT * FROM Shipping"; 
        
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
    const shippingId = req.params.id;
    // Lấy thêm address và logisticPartner
    const { status, trackingNum, address, logisticPartner } = req.body; 

    try {
        // 1. Xây dựng câu lệnh SQL động
        const updateFields = [];
        const updateValues = [];

        if (status) { 
            updateFields.push("Ship_Status = ?"); 
            updateValues.push(status); 
        }
        if (trackingNum) { 
            updateFields.push("Tracking_num = ?"); 
            updateValues.push(trackingNum); 
        }
        if (address) { 
            updateFields.push("Address = ?"); 
            updateValues.push(address); 
        }
        if (logisticPartner) { 
            updateFields.push("Logistic_partner = ?"); 
            updateValues.push(logisticPartner); 
        }

        // Nếu không có gì để update thì báo lỗi nhẹ
        if (updateFields.length === 0) {
             return res.status(400).json({ error: "Không có dữ liệu nào được gửi lên để cập nhật." });
        }

        // 2. Ghép chuỗi SQL
        const sql = `UPDATE Shipping SET ${updateFields.join(', ')} WHERE Shipping_ID = ?`;
        updateValues.push(shippingId); // Thêm ID vào cuối cùng cho mệnh đề WHERE

        // 3. Thực thi
        const [result] = await db.query(sql, updateValues);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy bản ghi vận chuyển để cập nhật." });
        }

        res.status(200).json({ message: "Cập nhật thông tin vận chuyển thành công!" });

    } catch (error) {
        console.error('Error updating shipping:', error);
        // Xử lý lỗi trùng Tracking Number
        if (error.errno === 1062) {
             return res.status(409).json({ error: "Mã vận đơn (Tracking Number) này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server khi cập nhật vận chuyển.' });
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