const db = require('../config/db'); 

exports.checkCouponValidity = async (req, res) => {
    const code = req.params.code;

    try {
        //  Thêm đầy đủ các cột cần thiết
        const sql = `
            SELECT 
                Code, 
                Discount_value, 
                Discount_type,
                Min_order_value, 
                Valid_from,
                Valid_to, 
                Status 
            FROM Coupon 
            WHERE Code = ?
        `;
        
        const [coupons] = await db.query(sql, [code]);

        if (coupons.length === 0) {
            return res.status(404).json({ error: "Mã giảm giá không tồn tại." });
        }
        
        const coupon = coupons[0];
        
        // Kiểm tra trạng thái
        if (coupon.Status !== 'active') {
            return res.status(400).json({ error: "Mã giảm giá đã bị vô hiệu hóa." });
        }
        
        const today = new Date();
        const validTo = new Date(coupon.Valid_to);
        const validFrom = new Date(coupon.Valid_from);
        
        // Kiểm tra chưa đến ngày bắt đầu
        if (today < validFrom) {
            return res.status(400).json({ error: "Mã giảm giá chưa có hiệu lực." });
        }
        
        // Kiểm tra đã hết hạn
        if (today > validTo) {
            return res.status(400).json({ error: "Mã giảm giá đã hết hạn." });
        }

        //  Trả về thông tin đầy đủ
        res.status(200).json({ 
            message: "Mã giảm giá hợp lệ!",
            code: coupon.Code,
            discount: coupon.Discount_value,
            type: coupon.Discount_type, // 'percentage' hoặc 'fixed'
            minOrder: coupon.Min_order_value,
            validFrom: coupon.Valid_from,
            validTo: coupon.Valid_to
        });

    } catch (error) {
        console.error('Error checking coupon validity:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi kiểm tra mã giảm giá.' });
    }
};

exports.getAllCoupons = async (req, res) => {
    try {
        // [CÂU LỆNH SQL CỦA BẠN]
        const sql = "SELECT * FROM Coupon"; 
        
        const [records] = await db.query(sql);

        res.status(200).json(records);

    } catch (error) {
        console.error('Error fetching coupon records:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi truy vấn mã giảm giá.' });
    }
};

exports.createCoupon = async (req, res) => {
    // 1. Lấy thông tin cần thiết từ req.body
    const { code, discountType, discountValue, minOrderValue, validFrom, validTo, status } = req.body;

    // 2. Kiểm tra dữ liệu bắt buộc (Code, Discount_value, Valid_to là tối thiểu)
    if (!code || !discountValue || !validTo) {
        return res.status(400).json({ error: "Thiếu Code, Giá trị giảm hoặc Ngày hết hạn." });
    }

    try {
        // [CÂU LỆNH SQL CỦA BẠN]
        const sql = `
            INSERT INTO Coupon 
            (Code, Discount_type, Discount_value, Min_order_value, Valid_from, Valid_to, Status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [code, discountType, discountValue, minOrderValue, validFrom, validTo, status];
        
        await db.query(sql, values);

        res.status(201).json({ message: `Mã giảm giá ${code} đã được tạo thành công!` });

    } catch (error) {
        console.error('Error creating coupon:', error);
        
        // Xử lý lỗi trùng lặp mã code (UNIQUE KEY)
        if (error.errno === 1062) {
             return res.status(409).json({ error: "Mã giảm giá này đã tồn tại." });
        }
        res.status(500).json({ error: 'Lỗi server nội bộ khi tạo mã giảm giá.' });
    }
};

exports.updateCoupon = async (req, res) => {
    // 1. Lấy mã code từ đường dẫn và các trường update từ body
    const code = req.params.code;
    const { discountType, discountValue, minOrderValue, validFrom, validTo, status } = req.body;
    
    // 2. Viết SQL UPDATE và xử lý lỗi
    try {
        const sql = `
            UPDATE Coupon
            SET Discount_type = ?, Discount_value = ?, Min_order_value = ?, Valid_from = ?, Valid_to = ?, Status = ?
            WHERE Code = ?
        `;
        const values = [discountType, discountValue, minOrderValue, validFrom, validTo, status, code];

        const [result] = await db.query(sql, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Không tìm thấy mã giảm giá để cập nhật." });
        }

        res.status(200).json({ message: "Cập nhật mã giảm giá thành công!" });

    } catch (error) {
        console.error('Error updating coupon:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi cập nhật mã giảm giá.' });
    }
};

exports.deleteCoupon = async (req, res) => {
    // 1. Lấy mã code từ đường dẫn
    const code = req.params.code;
    
    // 2. Viết SQL DELETE và xử lý lỗi
    try {
        const sql = "DELETE FROM Coupon WHERE Code = ?";
        const [result] = await db.query(sql, [code]);

        if (result.affectedRows === 0) {
             return res.status(404).json({ error: "Không tìm thấy mã giảm giá để xóa." });
        }
        
        res.status(200).json({ message: "Xóa mã giảm giá thành công!" });

    } catch (error) {
        console.error('Error deleting coupon:', error);
        res.status(500).json({ error: 'Lỗi server nội bộ khi xóa mã giảm giá.' });
    }
};
// Lấy tất cả mã giảm giá còn hiệu lực (Công khai - không cần token)
exports.getAvailableCoupons = async (req, res) => {
    try {
        const sql = `
            SELECT 
                Code, 
                Discount_type, 
                Discount_value, 
                Min_order_value, 
                Valid_from,
                Valid_to
            FROM Coupon
            WHERE Status = 'active'
              AND Valid_from <= CURDATE()
              AND Valid_to >= CURDATE()
            ORDER BY Discount_value DESC
        `;
        
        const [coupons] = await db.query(sql);

        res.status(200).json({
            message: "Danh sách mã giảm giá khả dụng",
            count: coupons.length,
            coupons: coupons
        });

    } catch (error) {
        console.error('Error fetching available coupons:', error);
        res.status(500).json({ error: 'Lỗi server khi lấy danh sách mã giảm giá.' });
    }
};

// Áp dụng mã giảm giá (tính toán giảm giá)
exports.applyCoupon = async (req, res) => {
    const { couponCode, orderTotal } = req.body;

    if (!couponCode || !orderTotal) {
        return res.status(400).json({ error: "Thiếu mã giảm giá hoặc tổng đơn hàng." });
    }

    try {
        const [coupons] = await db.query(
            `SELECT * FROM Coupon WHERE Code = ? AND Status = 'active'`,
            [couponCode]
        );

        if (coupons.length === 0) {
            return res.status(404).json({ error: "Mã giảm giá không hợp lệ." });
        }

        const coupon = coupons[0];
        const today = new Date();
        const validFrom = new Date(coupon.Valid_from);
        const validTo = new Date(coupon.Valid_to);

        // Kiểm tra thời hạn
        if (today < validFrom || today > validTo) {
            return res.status(400).json({ error: "Mã giảm giá không trong thời hạn sử dụng." });
        }

        // Kiểm tra giá trị đơn hàng tối thiểu
        if (orderTotal < coupon.Min_order_value) {
            return res.status(400).json({ 
                error: `Đơn hàng tối thiểu ${coupon.Min_order_value.toLocaleString()}đ để áp dụng mã này.` 
            });
        }

        // Tính giảm giá
        let discountAmount = 0;
        if (coupon.Discount_type === 'percent') {
            discountAmount = (orderTotal * coupon.Discount_value) / 100;
        } else { // 'amount'
            discountAmount = coupon.Discount_value;
        }

        const finalTotal = Math.max(0, orderTotal - discountAmount);

        res.status(200).json({
            message: "Áp dụng mã giảm giá thành công!",
            couponCode: coupon.Code,
            discountType: coupon.Discount_type,
            discountValue: coupon.Discount_value,
            originalTotal: orderTotal,
            discountAmount: discountAmount,
            finalTotal: finalTotal
        });

    } catch (error) {
        console.error('Error applying coupon:', error);
        res.status(500).json({ error: 'Lỗi server khi áp dụng mã giảm giá.' });
    }
};

