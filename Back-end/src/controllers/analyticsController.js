const db = require('../config/db');

const ALLOWED_EVENT_TYPES = [
    'SURVEY_COMPLETED',
    'RECOMMENDATION_GENERATED',
    'BUNDLE_ACCEPTED',
    'PURCHASE_COMPLETED',
];

/**
 * PHONG-19: Ghi sự kiện phễu đề xuất (idempotent, chống đếm lặp)
 */
exports.recordEvent = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: 'Cần đăng nhập để ghi sự kiện.' });
        }

        const { eventType, sessionId, bundleId, requestId, metadata } = req.body || {};

        if (!eventType || !ALLOWED_EVENT_TYPES.includes(eventType)) {
            return res.status(400).json({
                error: `eventType không hợp lệ. Chỉ chấp nhận: ${ALLOWED_EVENT_TYPES.join(', ')}`,
            });
        }

        if (!requestId || typeof requestId !== 'string' || requestId.trim().length === 0) {
            return res.status(400).json({ error: 'requestId là bắt buộc (chuỗi tối đa 64 ký tự).' });
        }

        const cleanRequestId = requestId.trim().slice(0, 64);
        const metaJson = metadata ? JSON.stringify(metadata) : null;

        // Chống đếm trùng qua UNIQUE KEY (User_ID, Request_ID, Event_Type)
        const sql = `
            INSERT INTO Recommendation_Event 
                (User_ID, Event_Type, Session_ID, Bundle_ID, Request_ID, Metadata)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                Event_ID = LAST_INSERT_ID(Event_ID)
        `;

        const [result] = await db.query(sql, [
            userId,
            eventType,
            sessionId || null,
            bundleId || null,
            cleanRequestId,
            metaJson,
        ]);

        const isNew = result.affectedRows === 1;

        return res.status(200).json({
            success: true,
            isNew,
            eventType,
            requestId: cleanRequestId,
        });
    } catch (error) {
        console.error('Error recording recommendation event:', error);
        return res.status(500).json({ error: 'Lỗi server khi ghi nhận sự kiện phân tích.' });
    }
};

/**
 * PHONG-19: Truy vấn số liệu phễu chuyển đổi (Last-touch Attribution)
 * Lấy số liệu từ server CSDL, không phụ thuộc event do FE gửi đơn thuần.
 */
exports.getFunnelMetrics = async (req, res) => {
    try {
        // 1. Thống kê các sự kiện trên phễu từ Recommendation_Event
        const [eventCounts] = await db.query(`
            SELECT 
                Event_Type,
                COUNT(DISTINCT CONCAT(User_ID, '_', Request_ID)) AS unique_actions,
                COUNT(DISTINCT User_ID) AS unique_users
            FROM Recommendation_Event
            GROUP BY Event_Type
        `);

        const metricsMap = {};
        for (const row of eventCounts) {
            metricsMap[row.Event_Type] = {
                actions: Number(row.unique_actions),
                users: Number(row.unique_users),
            };
        }

        const surveys = metricsMap['SURVEY_COMPLETED']?.actions || 0;
        const recommendations = metricsMap['RECOMMENDATION_GENERATED']?.actions || 0;
        const bundleAccepted = metricsMap['BUNDLE_ACCEPTED']?.actions || 0;

        // 2. Thống kê đơn hàng thực tế chuyển đổi từ combo (Server verified via source_bundle_id)
        const [purchaseStats] = await db.query(`
            SELECT 
                COUNT(DISTINCT O.Order_ID) AS attributed_orders,
                COUNT(DISTINCT O.Buyer_ID) AS attributed_buyers,
                COALESCE(SUM(OD.Quantity * OD.Price), 0) AS total_attributed_revenue_vnd
            FROM \`Order\` O
            JOIN Order_Detail OD ON O.Order_ID = OD.Order_ID
            WHERE OD.source_bundle_id IS NOT NULL
              AND O.Status NOT IN ('canceled')
        `);

        const attributedOrders = Number(purchaseStats[0]?.attributed_orders || 0);
        const attributedBuyers = Number(purchaseStats[0]?.attributed_buyers || 0);
        const attributedRevenueVnd = Number(purchaseStats[0]?.total_attributed_revenue_vnd || 0);

        // 3. Tính tỷ lệ chuyển đổi (Conversion Rates)
        const recToAcceptRate = recommendations > 0 ? (bundleAccepted / recommendations) * 100 : 0;
        const acceptToPurchaseRate = bundleAccepted > 0 ? (attributedOrders / bundleAccepted) * 100 : 0;
        const overallFunnelRate = recommendations > 0 ? (attributedOrders / recommendations) * 100 : 0;

        return res.status(200).json({
            funnel: {
                surveysCompleted: surveys,
                recommendationsGenerated: recommendations,
                bundlesAccepted: bundleAccepted,
                ordersAttributed: attributedOrders,
                attributedBuyers,
                attributedRevenueVnd,
            },
            conversionRates: {
                generationRate: surveys > 0 ? Number(((recommendations / surveys) * 100).toFixed(1)) : 0,
                acceptanceRate: Number(recToAcceptRate.toFixed(1)),
                purchaseConversionRate: Number(acceptToPurchaseRate.toFixed(1)),
                overallConversionRate: Number(overallFunnelRate.toFixed(1)),
            },
            attributionModel: 'Last-touch via source_bundle_id on Order_Detail',
            note: 'Dữ liệu được xác thực trực tiếp trên server; không dựa vào purchase events do client gửi.',
        });
    } catch (error) {
        console.error('Error fetching recommendation funnel metrics:', error);
        return res.status(500).json({ error: 'Lỗi server khi tính toán phễu chuyển đổi.' });
    }
};

