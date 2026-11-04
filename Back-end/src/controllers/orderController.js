const db = require('../config/db');

exports.placeOrder = async (req, res) => {
    const userId = req.user.id;
    let connection;

    try {
        let orderItems = [];
        let isDirect = false;

        // 1. Trường hợp Mua ngay trực tiếp (độc lập hoàn toàn với giỏ hàng)
        if (Array.isArray(req.body?.items) && req.body.items.length > 0) {
            isDirect = true;
            const bookIds = req.body.items.map(it => it.bookId || it.Book_ID);
            const [books] = await db.query(
                'SELECT Book_ID, Title, Price, Stock_quantity FROM Book WHERE Book_ID IN (?)',
                [bookIds]
            );
            const bookMap = new Map(books.map(b => [b.Book_ID, b]));

            for (const item of req.body.items) {
                const bId = item.bookId || item.Book_ID;
                const book = bookMap.get(bId);
                if (!book) {
                    return res.status(404).json({ error: 'Sách ' + bId + ' không tồn tại.' });
                }
                const qty = item.quantity || item.Quantity || 1;
                if (book.Stock_quantity < qty) {
                    return res.status(400).json({ error: 'Hết hàng: Sách ' + (book.Title || bId) + ' chỉ còn ' + book.Stock_quantity + ' cuốn.' });
                }
                orderItems.push({
                    Book_ID: bId,
                    Quantity: qty,
                    Price: Number(item.price ?? item.Item_Price ?? book.Price),
                    Stock_quantity: book.Stock_quantity,
                    source_bundle_id: item.sourceBundleId || item.source_bundle_id || req.body?.bundleId || null
                });
            }
        } else {
            let query = 'SELECT CI.Cart_Item_ID, CI.Book_ID, CI.Quantity, CI.Price, CI.source_bundle_id, T1.Cart_ID, B.Stock_quantity FROM Buyer T1 JOIN Cart_Item CI ON T1.Cart_ID = CI.Cart_ID JOIN Book B ON CI.Book_ID = B.Book_ID WHERE T1.User_ID = ?';
            const params = [userId];

            if (Array.isArray(req.body?.cartItemIds) && req.body.cartItemIds.length > 0) {
                query += ' AND CI.Cart_Item_ID IN (?)';
                params.push(req.body.cartItemIds);
            } else if (Array.isArray(req.body?.bookIds) && req.body.bookIds.length > 0) {
                query += ' AND CI.Book_ID IN (?)';
                params.push(req.body.bookIds);
            }

            const [cartData] = await db.query(query, params);

            if (cartData.length === 0) {
                return res.status(404).json({ error: 'Không tìm thấy sản phẩm hợp lệ trong giỏ để đặt hàng.' });
            }

            orderItems = cartData;
        }

        // 2. [KIỂM TRA TỒN KHO]
        for (const item of orderItems) {
            if (item.Stock_quantity < item.Quantity) {
                return res.status(400).json({ error: 'Hết hàng: Sách ' + item.Book_ID + ' chỉ còn ' + item.Stock_quantity + ' cuốn.' });
            }
        }

        // 3. BẮT ĐẦU TRANSACTION
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 4. TÍNH TOÁN GIÁ TRỊ VÀ TẠO ORDER HEADER
        let subtotal = 0;
        for (const it of orderItems) {
            subtotal += (Number(it.Price) || 0) * (Number(it.Quantity) || 1);
        }
        subtotal = Math.round(subtotal / 10000) * 10000;
        const shippingFee = Number(req.body?.shippingFee) || 30000;
        const discountAmount = Number(req.body?.discountAmount) || 0;
        const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);
        const recipient = req.body?.shippingRecipient || req.body?.fullName || 'Khách hàng';
        const phone = req.body?.shippingPhone || req.body?.phone || '0900000000';
        const address = req.body?.shippingAddress || (req.body?.address ? `${req.body.address}, ${req.body?.city || ''}` : 'Địa chỉ giao hàng');
        const paymentMethod = req.body?.paymentMethod || 'COD';
        const logisticPartner = req.body?.shippingMethod || req.body?.logisticPartner || 'Giao Hàng Nhanh (GHN)';

        await connection.query(`
            INSERT INTO \`Order\` (
                Buyer_ID, Status, subtotal_amount, discount_amount, 
                shipping_fee, total_amount, currency, shipping_recipient, 
                shipping_phone, shipping_address, payment_method
            ) VALUES (?, 'confirmed', ?, ?, ?, ?, 'VND', ?, ?, ?, ?)
        `, [userId, subtotal, discountAmount, shippingFee, totalAmount, recipient, phone, address, paymentMethod]);
        
        // 4b. TRUY VẤN LẠI ID VỪA ĐƯỢC TẠO BỞI TRIGGER (FIX LỖI)
        const [insertedOrder] = await connection.query("SELECT Order_ID FROM `Order` WHERE Buyer_ID = ? ORDER BY Order_date DESC LIMIT 1", [userId]);
        
        if (insertedOrder.length === 0) {
             await connection.rollback();
             connection.release();
             return res.status(500).json({ error: 'Không lấy được ID đơn hàng đã tạo.' });
        }
        
        const orderId = insertedOrder[0].Order_ID;
        
        // 5. TẠO ORDER DETAILS (Lưu nguồn gốc source_bundle_id để đo chuyển đổi)
        const detailPromises = orderItems.map(item => {
            const sourceBundleId = item.source_bundle_id || (isDirect ? (req.body?.bundleId || null) : null);
            return connection.query(
                "INSERT INTO Order_Detail (Book_ID, Order_ID, Quantity, Price, source_bundle_id) VALUES (?, ?, ?, ?, ?)",
                [item.Book_ID, orderId, item.Quantity, item.Price, sourceBundleId]
            );
        });
        await Promise.all(detailPromises);

        // 6. TẠO LIÊN KẾT THANH TOÁN (Payment)
        const payStatus = paymentMethod === 'COD' ? 'pending' : 'success';
        await connection.query(`
            INSERT INTO Payment (Payment_method, Amount, Pay_Status, Date)
            VALUES (?, ?, ?, NOW())
        `, [paymentMethod, totalAmount, payStatus]);
        const [[curPay]] = await connection.query("SELECT Payment_ID FROM Payment ORDER BY Payment_ID DESC LIMIT 1");
        if (curPay?.Payment_ID) {
            await connection.query("INSERT IGNORE INTO Order_Payment (Order_ID, Payment_ID) VALUES (?, ?)", [orderId, curPay.Payment_ID]);
        }

        // 6b. TẠO LIÊN KẾT VẬN CHUYỂN (Shipping)
        const trackingNum = 'VN' + Math.floor(10000000 + Math.random() * 90000000);
        await connection.query(`
            INSERT INTO Shipping (Address, Delivery_date, Logistic_partner, Tracking_num, Ship_Status)
            VALUES (?, DATE_ADD(NOW(), INTERVAL 3 DAY), ?, ?, 'pending')
        `, [address, logisticPartner, trackingNum]);
        const [[curShip]] = await connection.query("SELECT Shipping_ID FROM Shipping WHERE Tracking_num = ?", [trackingNum]);
        if (curShip?.Shipping_ID) {
            await connection.query("INSERT IGNORE INTO Order_Shipping (Order_ID, Shipping_ID) VALUES (?, ?)", [orderId, curShip.Shipping_ID]);
        }

        // PHONG-19: Tự động ghi sự kiện PURCHASE_COMPLETED phía server khi đơn hàng chốt combo thành công
        const attributedBundleIds = [...new Set(orderItems.map(it => it.source_bundle_id || (isDirect ? req.body?.bundleId : null)).filter(Boolean))];
        for (const bId of attributedBundleIds) {
            try {
                await connection.query(
                    `INSERT INTO Recommendation_Event 
                        (User_ID, Event_Type, Bundle_ID, Request_ID, Metadata)
                     VALUES (?, 'PURCHASE_COMPLETED', ?, ?, ?)
                     ON DUPLICATE KEY UPDATE Event_ID = LAST_INSERT_ID(Event_ID)`,
                    [userId, bId, `order-${orderId}-${bId}`, JSON.stringify({ orderId })]
                );
            } catch (err) {
                console.warn('Could not record purchase event for bundle:', bId, err.message);
            }
        }

        // 7. XÓA CÁC SẢN PHẨM ĐÃ ĐẶT KHỎI GIỎ HÀNG (CHỈ KHI ĐẶT TỪ GIỎ HÀNG)
        if (!isDirect) {
            const orderedItemIds = orderItems.map(item => item.Cart_Item_ID).filter(Boolean);
            if (orderedItemIds.length > 0 && orderItems[0]?.Cart_ID) {
                await connection.query('DELETE FROM Cart_Item WHERE Cart_ID = ? AND Cart_Item_ID IN (?)', [orderItems[0].Cart_ID, orderedItemIds]);
            }
        }

        // 8. KẾT THÚC TRANSACTION
        await connection.commit();
        res.status(201).json({ message: "Đặt hàng thành công!", orderId: orderId });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error during Order Transaction:', error);
        res.status(500).json({ error: 'Lỗi giao dịch đặt hàng nội bộ.' });
    } finally {
        if (connection) connection.release();
    }
};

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
