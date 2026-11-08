const db = require('../config/db');
const orderStateService = require('../services/orderStateService');

function handleOrderError(error, res) {
    const status = error.status || 500;
    if (status >= 500) console.error('Order request failed:', error.code || error.message);
    return res.status(status).json({
        code: error.code || 'ORDER_ERROR',
        error: status >= 500 ? 'Không thể xử lý đơn hàng. Vui lòng thử lại.' : error.message,
    });
}

function legacyCheckoutUnavailable(req, res) {
    return res.status(410).json({
        code: 'LEGACY_CHECKOUT_UNAVAILABLE',
        error: 'Đặt hàng cũ đã được tắt; vui lòng sử dụng checkout có quote và kiểm tra trạng thái mới.',
    });
}

async function loadOrderDetail(orderId, userId, isAdmin, res) {
    const orderParams = isAdmin ? [orderId] : [orderId, userId];
    const ownershipClause = isAdmin ? '' : ' AND O.Buyer_ID = ?';
    const orderSql = `
        SELECT O.Order_ID, O.Buyer_ID, O.Order_date, O.Status,
               O.subtotal_amount AS Subtotal_Vnd,
               O.discount_amount AS Discount_Vnd,
               O.shipping_fee AS Shipping_Fee_Vnd,
               O.total_amount AS Total_Vnd,
               O.currency AS Currency,
               O.shipping_option_id AS Shipping_Option_ID,
               O.shipping_recipient AS Shipping_Recipient,
               O.shipping_phone AS Shipping_Phone,
               O.shipping_address AS Shipping_Address,
               O.payment_method AS Selected_Payment_Method,
               P.Payment_method, P.Amount AS Payment_Amount, P.Pay_Status,
               S.Ship_Status, S.Tracking_num, S.Logistic_partner,
               COALESCE(S.Address, O.shipping_address) AS Shipping_Address_Current
        FROM \`Order\` O
        LEFT JOIN Order_Payment OP ON OP.Order_ID = O.Order_ID
        LEFT JOIN Payment P ON P.Payment_ID = OP.Payment_ID
        LEFT JOIN Order_Shipping OS ON OS.Order_ID = O.Order_ID
        LEFT JOIN Shipping S ON S.Shipping_ID = OS.Shipping_ID
        WHERE O.Order_ID = ?${ownershipClause}
        LIMIT 1`;
    const [orders] = await db.query(orderSql, orderParams);
    if (orders.length === 0) {
        return res.status(404).json({ code: 'ORDER_NOT_FOUND', error: 'Không tìm thấy đơn hàng.' });
    }

    const [items] = await db.query(
        `SELECT OD.Order_detail_ID, OD.Book_ID, B.Title, B.ISBN, B.Cover_URL,
                OD.Quantity, OD.Price, (OD.Quantity * OD.Price) AS Subtotal,
                OD.source_bundle_id
         FROM Order_Detail OD
         LEFT JOIN Book B ON B.Book_ID = OD.Book_ID
         WHERE OD.Order_ID = ?
         ORDER BY OD.Order_detail_ID`,
        [orderId]
    );
    const order = orders[0];
    const itemSubtotal = items.reduce((sum, item) => sum + Number(item.Subtotal || 0), 0);
    const subtotal = order.Subtotal_Vnd === null ? itemSubtotal : Number(order.Subtotal_Vnd);
    const total = order.Total_Vnd === null
        ? Number(order.Payment_Amount ?? itemSubtotal)
        : Number(order.Total_Vnd);

    return res.status(200).json({
        order: {
            ...order,
            Subtotal_Vnd: subtotal,
            Discount_Vnd: Number(order.Discount_Vnd || 0),
            Shipping_Fee_Vnd: Number(order.Shipping_Fee_Vnd || 0),
            Total_Vnd: total,
            Total_price: total,
            Payment_Status: order.Pay_Status || 'pending',
            Shipping_Address: order.Shipping_Address_Current || order.Shipping_Address || null,
        },
        items,
    });
}

exports.legacyCheckoutUnavailable = legacyCheckoutUnavailable;

exports.getAdminOrderOverview = async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT O.Order_ID, O.Order_date, O.Status AS Order_Status, O.Buyer_ID,
                   CONCAT(U.Last_name, ' ', U.First_name) AS Customer_Name, U.Email,
                   O.subtotal_amount AS Subtotal_Vnd, O.discount_amount AS Discount_Vnd,
                   O.shipping_fee AS Shipping_Fee_Vnd,
                   COALESCE(O.total_amount, P.Amount) AS Total_Vnd,
                   P.Amount AS Total_Paid, P.Payment_method, P.Pay_Status,
                   S.Ship_Status, S.Address AS Shipping_Address,
                   S.Logistic_partner, S.Tracking_num
            FROM \`Order\` O
            JOIN User U ON O.Buyer_ID = U.User_ID
            LEFT JOIN Order_Payment OP ON O.Order_ID = OP.Order_ID
            LEFT JOIN Payment P ON OP.Payment_ID = P.Payment_ID
            LEFT JOIN Order_Shipping OS ON O.Order_ID = OS.Order_ID
            LEFT JOIN Shipping S ON OS.Shipping_ID = S.Shipping_ID
            ORDER BY O.Order_date DESC
        `);
        return res.status(200).json(orders);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.updateOrder = async (req, res) => {
    return exports.updateOrderByAdmin(req, res);
};

exports.deleteOrderByAdmin = (req, res) => res.status(410).json({
    code: 'ORDER_HISTORY_PRESERVED',
    error: 'Đơn hàng không thể bị xóa; hãy dùng thao tác hủy để giữ lịch sử và hoàn kho an toàn.',
});

exports.updateOrderByAdmin = async (req, res) => {
    const orderId = req.params.id || req.params.orderId;
    const status = req.body?.status;
    try {
        const result = status === 'canceled'
            ? await orderStateService.cancelOrder(orderId, { userId: req.user.id, isAdmin: true })
            : await orderStateService.updateOrderStatus(orderId, status);
        return res.status(200).json(result);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.cancelOwnOrder = async (req, res) => {
    try {
        const result = await orderStateService.cancelOrder(
            req.params.orderId,
            { userId: req.user.id, isAdmin: false }
        );
        return res.status(200).json(result);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.getOrders = async (req, res) => {
    try {
        const [orders] = await db.query(
            `SELECT Order_ID, Order_date, Status
             FROM \`Order\`
             WHERE Buyer_ID = ?
             ORDER BY Order_date DESC`,
            [req.user.id]
        );
        return res.status(200).json(orders);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.getOrderDetail = async (req, res) => {
    try {
        return await loadOrderDetail(req.params.orderId, req.user.id, false, res);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.getAdminOrderDetail = async (req, res) => {
    try {
        return await loadOrderDetail(req.params.orderId, req.user.id, true, res);
    } catch (error) {
        return handleOrderError(error, res);
    }
};

exports.getOrderHistory = async (req, res) => {
    try {
        const [history] = await db.query(
            `SELECT O.Order_ID, O.Order_date, O.Status AS Order_Status,
                    O.subtotal_amount AS Subtotal_Vnd, O.discount_amount AS Discount_Vnd,
                    O.shipping_fee AS Shipping_Fee_Vnd,
                    COALESCE(O.total_amount, P.Amount) AS Total_Vnd,
                    P.Payment_method, P.Amount AS Total_Paid, P.Pay_Status,
                    S.Tracking_num, S.Ship_Status,
                    COALESCE(S.Address, O.shipping_address) AS Shipping_Address,
                    S.Logistic_partner
             FROM \`Order\` O
             LEFT JOIN Order_Payment OP ON OP.Order_ID = O.Order_ID
             LEFT JOIN Payment P ON P.Payment_ID = OP.Payment_ID
             LEFT JOIN Order_Shipping OS ON OS.Order_ID = O.Order_ID
             LEFT JOIN Shipping S ON S.Shipping_ID = OS.Shipping_ID
             WHERE O.Buyer_ID = ?
             ORDER BY O.Order_date DESC`,
            [req.user.id]
        );
        return res.status(200).json(history);
    } catch (error) {
        return handleOrderError(error, res);
    }
};
