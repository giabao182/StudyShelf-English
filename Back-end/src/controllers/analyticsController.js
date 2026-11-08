const db = require('../config/db');

const ALLOWED_EVENT_TYPES = [
    'SURVEY_COMPLETED',
    'RECOMMENDATION_GENERATED',
    'BUNDLE_ACCEPTED',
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

        if (sessionId) {
            const [sessions] = await db.query(
                'SELECT Session_ID FROM Recommendation_Session WHERE Session_ID = ? AND User_ID = ?',
                [sessionId, userId]
            );
            if (!sessions || sessions.length === 0) {
                return res.status(403).json({
                    error: 'Session không tồn tại hoặc không thuộc quyền sở hữu của người dùng.',
                });
            }
        }

        if (bundleId) {
            const [bundles] = await db.query(
                'SELECT Bundle_ID FROM Bundle WHERE Bundle_ID = ? AND User_ID = ?',
                [bundleId, userId]
            );
            if (!bundles || bundles.length === 0) {
                return res.status(403).json({
                    error: 'Bundle không tồn tại hoặc không thuộc quyền sở hữu của người dùng.',
                });
            }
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

/**
 * Tổng hợp toàn diện dữ liệu bán hàng, lượt mua, doanh số và hành vi khách hàng
 */
exports.getDashboardMetrics = async (req, res) => {
    try {
        // 1. Chỉ số tổng hợp doanh số và đơn hàng
        const [revResult] = await db.query(`
            SELECT 
                COALESCE(SUM(CASE WHEN Status != 'canceled' THEN Total_amount ELSE 0 END), 0) AS total_revenue,
                COALESCE(SUM(CASE WHEN Status = 'delivered' THEN Total_amount ELSE 0 END), 0) AS completed_revenue,
                COUNT(*) AS total_orders,
                COUNT(CASE WHEN Status = 'delivered' THEN 1 END) AS delivered_orders,
                COUNT(CASE WHEN Status = 'confirmed' THEN 1 END) AS confirmed_orders,
                COUNT(CASE WHEN Status = 'canceled' THEN 1 END) AS canceled_orders
            FROM \`Order\`
        `);
        const rev = revResult[0] || {};
        const totalRevenue = Number(rev.total_revenue || 0);
        const completedRevenue = Number(rev.completed_revenue || 0);
        const totalOrders = Number(rev.total_orders || 0);
        const deliveredOrders = Number(rev.delivered_orders || 0);
        const confirmedOrders = Number(rev.confirmed_orders || 0);
        const canceledOrders = Number(rev.canceled_orders || 0);

        // 2. Tổng số sách đã bán ra (không tính đơn hủy)
        const [booksSoldResult] = await db.query(`
            SELECT COALESCE(SUM(OD.Quantity), 0) AS total_books_sold
            FROM Order_Detail OD
            JOIN \`Order\` O ON OD.Order_ID = O.Order_ID
            WHERE O.Status != 'canceled'
        `);
        const totalBooksSold = Number(booksSoldResult[0]?.total_books_sold || 0);

        // 3. Tổng số khách hàng
        const [customerResult] = await db.query(`
            SELECT COUNT(DISTINCT User_ID) AS total_customers FROM Buyer
        `);
        const totalCustomers = Number(customerResult[0]?.total_customers || 0);

        // 4. Phân bổ theo trạng thái đơn hàng
        const [statusStats] = await db.query(`
            SELECT 
                Status,
                COUNT(*) AS count,
                COALESCE(SUM(Total_amount), 0) AS revenue
            FROM \`Order\`
            GROUP BY Status
            ORDER BY count DESC
        `);

        // 5. Top 6 tựa sách bán chạy nhất
        const [topBooks] = await db.query(`
            SELECT 
                B.Book_ID, 
                B.Title, 
                B.Price, 
                B.Stock_quantity, 
                B.Cover_URL,
                COALESCE(SUM(OD.Quantity), 0) AS total_sold,
                COALESCE(SUM(OD.Quantity * OD.Price), 0) AS total_revenue
            FROM Book B
            JOIN Order_Detail OD ON B.Book_ID = OD.Book_ID
            JOIN \`Order\` O ON OD.Order_ID = O.Order_ID
            WHERE O.Status != 'canceled'
            GROUP BY B.Book_ID, B.Title, B.Price, B.Stock_quantity, B.Cover_URL
            ORDER BY total_sold DESC
            LIMIT 6
        `);

        // 6. 10 Đơn hàng mới nhất
        const [recentOrders] = await db.query(`
            SELECT 
                O.Order_ID, 
                O.Order_date, 
                O.Status, 
                O.Total_amount,
                U.First_name, 
                U.Last_name, 
                U.Email
            FROM \`Order\` O
            JOIN Buyer Byr ON O.Buyer_ID = Byr.User_ID
            JOIN User U ON Byr.User_ID = U.User_ID
            ORDER BY O.Order_date DESC, O.Order_ID DESC
            LIMIT 10
        `);

        // 7. Top từ khóa tìm kiếm
        const [topKeywords] = await db.query(`
            SELECT Search_query AS keyword, COUNT(*) AS count 
            FROM Search_History 
            WHERE Search_query IS NOT NULL AND TRIM(Search_query) != ''
            GROUP BY Search_query 
            ORDER BY count DESC 
            LIMIT 8
        `);

        // 8. Xu hướng doanh số gần đây
        const [dailySales] = await db.query(`
            SELECT 
                DATE(Order_date) AS date,
                COUNT(*) AS orders_count,
                COALESCE(SUM(Total_amount), 0) AS daily_revenue
            FROM \`Order\`
            WHERE Status != 'canceled'
            GROUP BY DATE(Order_date)
            ORDER BY date DESC
            LIMIT 7
        `);

        const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

        return res.status(200).json({
            summary: {
                totalRevenue,
                completedRevenue,
                totalOrders,
                deliveredOrders,
                confirmedOrders,
                canceledOrders,
                totalBooksSold,
                totalCustomers,
                avgOrderValue,
            },
            statusStats: statusStats.map(s => ({
                status: s.Status,
                count: Number(s.count),
                revenue: Number(s.revenue)
            })),
            topBooks: topBooks.map(b => ({
                id: b.Book_ID,
                title: b.Title,
                price: Number(b.Price),
                stock: Number(b.Stock_quantity),
                coverUrl: b.Cover_URL,
                totalSold: Number(b.total_sold),
                revenue: Number(b.total_revenue)
            })),
            recentOrders: recentOrders.map(o => ({
                orderId: o.Order_ID,
                orderDate: o.Order_date,
                status: o.Status,
                totalAmount: Number(o.Total_amount),
                customerName: `${o.Last_name || ''} ${o.First_name || ''}`.trim() || 'Khách hàng',
                email: o.Email
            })),
            topKeywords: topKeywords.map(k => ({
                keyword: k.keyword || k.Search_query || 'Sách tiếng Anh',
                count: Number(k.count)
            })),
            dailySales: dailySales.map(d => ({
                date: d.date,
                ordersCount: Number(d.orders_count),
                revenue: Number(d.daily_revenue)
            }))
        });
    } catch (error) {
        console.error('Error fetching dashboard metrics:', error);
        return res.status(500).json({ error: 'Lỗi server khi thống kê dữ liệu bán hàng.' });
    }
};

