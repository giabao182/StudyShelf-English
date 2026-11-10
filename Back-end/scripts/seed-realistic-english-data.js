const db = require('../src/config/db');

async function seedData() {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        console.log('--- BẮT ĐẦU CẬP NHẬT DỮ LIỆU CHUẨN SÁCH TIẾNG ANH & SEED DỮ LIỆU FAKE ---');

        // 1. Làm sạch Search_History cũ và chèn danh sách từ khóa tìm kiếm tiếng Anh chân thực
        await connection.query('DELETE FROM Search_History');
        await connection.query("UPDATE ID_Sequence SET Next_Val = 1 WHERE Table_Name = 'Search_History'");

        const keywordsConfig = [
            { query: 'IELTS Cambridge Practice Tests', targetCount: 58, resultCount: 16 },
            { query: 'English Grammar in Use Raymond Murphy', targetCount: 47, resultCount: 12 },
            { query: 'Oxford Collocations Dictionary', targetCount: 39, resultCount: 8 },
            { query: 'Luyện thi TOEIC 800+ cấp tốc', targetCount: 34, resultCount: 14 },
            { query: 'Destination B1 B2 Grammar & Vocabulary', targetCount: 29, resultCount: 10 },
            { query: 'English Vocabulary in Use Advanced', targetCount: 25, resultCount: 9 },
            { query: 'Sách tiếng Anh giao tiếp cho người đi làm', targetCount: 22, resultCount: 11 },
            { query: 'Phát âm tiếng Anh chuẩn Mỹ (Pronunciation in Use)', targetCount: 19, resultCount: 7 },
            { query: 'Tự học IELTS 6.5 từ con số 0', targetCount: 17, resultCount: 15 },
            { query: 'The Official Cambridge Guide to IELTS', targetCount: 15, resultCount: 6 },
            { query: 'Hackers TOEIC Listening & Reading', targetCount: 14, resultCount: 8 },
            { query: 'Collins Get Ready for IELTS', targetCount: 12, resultCount: 8 },
            { query: 'English Idioms & Phrasal Verbs in Use', targetCount: 11, resultCount: 6 },
            { query: 'Atomic Habits bản tiếng Anh', targetCount: 10, resultCount: 5 },
            { query: 'Oxford Word Skills Intermediate', targetCount: 9, resultCount: 7 },
            { query: 'Cambridge Vocabulary for IELTS Advanced', targetCount: 8, resultCount: 6 },
            { query: 'ETS TOEIC 2024 Regular Test 1000', targetCount: 7, resultCount: 6 },
        ];

        const buyers = [
            'USR001', 'USR002', 'USR003', 'USR004', 'USR005', 'USR006', 'USR007', 'USR008',
            'USR009', 'USR010', 'USR011', 'USR012', 'USR013', 'USR014', 'USR015', 'USR016',
            'USR017', 'USR018', 'USR019', 'USR020', 'USR021', 'USR022', 'USR023', 'USR024',
            'USR025', 'USR026', 'USR027', 'USR028', 'USR029', 'USR030', 'USR031', 'USR032'
        ];

        let searchCount = 0;
        for (const item of keywordsConfig) {
            for (let i = 0; i < item.targetCount; i++) {
                const buyerId = buyers[(i * 7 + item.targetCount) % buyers.length];
                // Phân bổ thời gian tìm kiếm từ 2026-10-25 đến 2026-11-10
                const dayOffset = (i * 3 + item.targetCount) % 17;
                const hourOffset = (i * 5 + 8) % 24;
                const minOffset = (i * 13 + 12) % 60;
                const secOffset = (i * 17 + 23) % 60;
                
                // Ngày: từ ngày 25/10 đến ngày 10/11
                let month = 10;
                let day = 25 + dayOffset;
                if (day > 31) {
                    month = 11;
                    day = day - 31;
                }
                const monthStr = month < 10 ? `0${month}` : `${month}`;
                const dayStr = day < 10 ? `0${day}` : `${day}`;
                const hourStr = hourOffset < 10 ? `0${hourOffset}` : `${hourOffset}`;
                const minStr = minOffset < 10 ? `0${minOffset}` : `${minOffset}`;
                const secStr = secOffset < 10 ? `0${secOffset}` : `${secOffset}`;
                const searchDate = `2026-${monthStr}-${dayStr} ${hourStr}:${minStr}:${secStr}`;

                await connection.query(
                    `INSERT INTO Search_History (Buyer_ID, Search_query, Search_date, Result_count) VALUES (?, ?, ?, ?)`,
                    [buyerId, item.query, searchDate, item.resultCount]
                );
                searchCount++;
            }
        }
        console.log(`[1/3] Đã tạo thành công ${searchCount} lượt tìm kiếm sách tiếng Anh chuẩn.`);

        // 2. Thêm các đơn hàng thực tế tháng 11/2026 để doanh số tháng này tăng trưởng đẹp mắt
        const newOrders = [
            {
                buyerId: 'USR001',
                orderDate: '2026-11-04 14:15:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK058', quantity: 2, price: 190000 }, // IELTS 18 Academic
                    { bookId: 'BOK035', quantity: 1, price: 150000 }  // Grammar in Use
                ],
                recipient: 'Alice Nguyen',
                phone: '0901234567',
                address: '123 Le Loi, Quan 1, TP.HCM',
                paymentMethod: 'COD'
            },
            {
                buyerId: 'USR002',
                orderDate: '2026-11-05 09:30:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK088', quantity: 2, price: 210000 }, // ETS TOEIC 2024 Vol 1
                    { bookId: 'BOK089', quantity: 1, price: 210000 }  // ETS TOEIC 2024 Vol 2
                ],
                recipient: 'Bob Tran',
                phone: '0912345678',
                address: '45 Hai Ba Trung, Quan Hoan Kiem, Ha Noi',
                paymentMethod: 'BANK_TRANSFER'
            },
            {
                buyerId: 'USR003',
                orderDate: '2026-11-05 16:45:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK044', quantity: 2, price: 140000 }, // Collocations Intermediate
                    { bookId: 'BOK101', quantity: 1, price: 160000 }  // Collocations Advanced
                ],
                recipient: 'Charlie Pham',
                phone: '0923456789',
                address: '78 Nguyen Hue, Da Nang',
                paymentMethod: 'VNPAY'
            },
            {
                buyerId: 'USR004',
                orderDate: '2026-11-06 10:20:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK062', quantity: 2, price: 170000 }, // Cambridge Vocabulary for IELTS
                    { bookId: 'BOK061', quantity: 1, price: 160000 }  // Cambridge Grammar for IELTS
                ],
                recipient: 'David Le',
                phone: '0934567890',
                address: '12 Tran Phu, Nha Trang',
                paymentMethod: 'COD'
            },
            {
                buyerId: 'USR005',
                orderDate: '2026-11-06 15:10:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK102', quantity: 2, price: 220000 }, // Atomic Habits
                    { bookId: 'BOK103', quantity: 1, price: 240000 }  // Sapiens
                ],
                recipient: 'Emily Vo',
                phone: '0945678901',
                address: '99 Nguyen Thi Minh Khai, Can Tho',
                paymentMethod: 'MOMO'
            },
            {
                buyerId: 'USR006',
                orderDate: '2026-11-07 11:00:00',
                status: 'delivered',
                items: [
                    { bookId: 'BOK059', quantity: 1, price: 200000 }, // IELTS 19 Academic
                    { bookId: 'BOK060', quantity: 1, price: 200000 }, // IELTS 20 Academic
                    { bookId: 'BOK064', quantity: 1, price: 250000 }  // The Official Cambridge Guide
                ],
                recipient: 'Frank Do',
                phone: '0956789012',
                address: '56 Phan Dang Luu, Binh Thanh, TP.HCM',
                paymentMethod: 'COD'
            },
            {
                buyerId: 'USR007',
                orderDate: '2026-11-07 17:40:00',
                status: 'confirmed',
                items: [
                    { bookId: 'BOK048', quantity: 2, price: 160000 }, // Pronunciation Intermediate
                    { bookId: 'BOK045', quantity: 1, price: 140000 }  // Idioms in Use
                ],
                recipient: 'Grace Hoang',
                phone: '0967890123',
                address: '34 Dinh Tien Hoang, Hue',
                paymentMethod: 'BANK_TRANSFER'
            },
            {
                buyerId: 'USR008',
                orderDate: '2026-11-08 08:50:00',
                status: 'confirmed',
                items: [
                    { bookId: 'BOK090', quantity: 1, price: 190000 }, // Hackers TOEIC Reading
                    { bookId: 'BOK091', quantity: 1, price: 190000 }  // Hackers TOEIC Listening
                ],
                recipient: 'Henry Vu',
                phone: '0978901234',
                address: '88 Cau Giay, Ha Noi',
                paymentMethod: 'COD'
            },
            {
                buyerId: 'USR009',
                orderDate: '2026-11-09 13:20:00',
                status: 'shipping',
                items: [
                    { bookId: 'BOK097', quantity: 2, price: 150000 }, // English for Emails
                    { bookId: 'BOK096', quantity: 1, price: 180000 }  // Market Leader
                ],
                recipient: 'Ivy Dang',
                phone: '0989012345',
                address: '15 Vo Van Tan, Quan 3, TP.HCM',
                paymentMethod: 'VNPAY'
            },
            {
                buyerId: 'USR010',
                orderDate: '2026-11-09 18:30:00',
                status: 'shipping',
                items: [
                    { bookId: 'BOK085', quantity: 2, price: 180000 }, // Collins IELTS Writing
                    { bookId: 'BOK084', quantity: 1, price: 170000 }  // Collins IELTS Reading
                ],
                recipient: 'Jack Bui',
                phone: '0990123456',
                address: '22 Bach Dang, Vung Tau',
                paymentMethod: 'COD'
            },
            {
                buyerId: 'USR011',
                orderDate: '2026-11-10 10:15:00',
                status: 'confirmed',
                items: [
                    { bookId: 'BOK057', quantity: 1, price: 180000 }, // IELTS 17 Academic
                    { bookId: 'BOK058', quantity: 1, price: 190000 }, // IELTS 18 Academic
                    { bookId: 'BOK036', quantity: 1, price: 120000 }  // Grammar Exercises
                ],
                recipient: 'Karen Ly',
                phone: '0902345678',
                address: '77 Hoang Dieu, Da Nang',
                paymentMethod: 'BANK_TRANSFER'
            },
            {
                buyerId: 'USR012',
                orderDate: '2026-11-10 14:40:00',
                status: 'confirmed',
                items: [
                    { bookId: 'BOK037', quantity: 2, price: 140000 }, // Essential Grammar in Use
                    { bookId: 'BOK041', quantity: 1, price: 130000 }  // Vocabulary in Use Elementary
                ],
                recipient: 'Leo Tran',
                phone: '0913456789',
                address: '101 Nguyen Trai, Thanh Xuan, Ha Noi',
                paymentMethod: 'COD'
            }
        ];

        let addedOrders = 0;
        for (const ord of newOrders) {
            let subtotal = 0;
            for (const it of ord.items) {
                subtotal += it.price * it.quantity;
            }
            const shippingFee = 30000;
            const totalAmount = subtotal + shippingFee;

            // Chèn đơn hàng (trigger tự sinh Order_ID)
            await connection.query(
                `INSERT INTO \`Order\` (
                    Buyer_ID, Order_date, Status, subtotal_amount, discount_amount, 
                    shipping_fee, total_amount, currency, shipping_option_id, 
                    shipping_recipient, shipping_phone, shipping_address, payment_method
                ) VALUES (?, ?, ?, ?, 0, ?, ?, 'VND', 'standard', ?, ?, ?, ?)`,
                [
                    ord.buyerId, ord.orderDate, ord.status, subtotal, 
                    shippingFee, totalAmount, ord.recipient, ord.phone, 
                    ord.address, ord.paymentMethod
                ]
            );

            // Lấy Order_ID vừa sinh
            const [lastOrder] = await connection.query(
                `SELECT Order_ID FROM \`Order\` WHERE Buyer_ID = ? ORDER BY Order_date DESC LIMIT 1`,
                [ord.buyerId]
            );
            const orderId = lastOrder[0]?.Order_ID;

            if (orderId) {
                for (const item of ord.items) {
                    await connection.query(
                        `INSERT INTO Order_Detail (Book_ID, Order_ID, Quantity, Price) VALUES (?, ?, ?, ?)`,
                        [item.bookId, orderId, item.quantity, item.price]
                    );
                }
                addedOrders++;
            }
        }
        console.log(`[2/3] Đã bổ sung thành công ${addedOrders} đơn hàng tiếng Anh tháng 11/2026.`);

        // 3. Bổ sung đánh giá & nhận xét (Review) chân thực cho các đầu sách tiếng Anh
        const englishReviews = [
            { bookId: 'BOK035', buyerId: 'USR001', rating: 5, comment: 'Cuốn sách gối đầu giường để học ngữ pháp tiếng Anh. Giải thích rất dễ hiểu, ví dụ thực tế và bài tập kèm đáp án chi tiết.' },
            { bookId: 'BOK035', buyerId: 'USR002', rating: 5, comment: 'Bản in đẹp, giấy xịn, không bị lem mực. Rất hài lòng về chất lượng đóng gói của shop!' },
            { bookId: 'BOK058', buyerId: 'USR003', rating: 5, comment: 'Đề Cambridge IELTS 18 rất sát với cấu trúc thi thực tế năm nay. Phần Audio rõ ràng, chuẩn giọng bản xứ.' },
            { bookId: 'BOK058', buyerId: 'USR004', rating: 5, comment: 'Phần Writing có nhiều bài mẫu band 7.0+ rất đáng học hỏi. Giao hàng cực nhanh!' },
            { bookId: 'BOK044', buyerId: 'USR005', rating: 5, comment: 'Học Collocations theo cuốn này giúp câu văn tiếng Anh tự nhiên hơn hẳn, nói và viết không bị gượng gạo.' },
            { bookId: 'BOK101', buyerId: 'USR006', rating: 5, comment: 'Sách dành cho ai muốn bứt phá band 7.5+ IELTS. Các cụm từ cao cấp và có tính ứng dụng cao.' },
            { bookId: 'BOK062', buyerId: 'USR007', rating: 5, comment: 'Từ vựng Cambridge IELTS chia theo chủ đề học rất vào, có bài test sau mỗi unit để ôn lại.' },
            { bookId: 'BOK088', buyerId: 'USR008', rating: 5, comment: 'Bộ đề ETS TOEIC 2024 không thể thiếu cho ai chuẩn bị thi. Giọng đọc phần Listening giống hệt đề thi thật tại IIG.' },
            { bookId: 'BOK085', buyerId: 'USR009', rating: 5, comment: 'Sách Collins Writing hướng dẫn từ bước lập dàn ý đến viết đoạn rất mạch lạc, phù hợp cho người mới bắt đầu.' },
            { bookId: 'BOK102', buyerId: 'USR010', rating: 5, comment: 'Atomic Habits bản tiếng Anh từ vựng tương đối dễ đọc, câu từ súc tích truyền cảm hứng mạnh mẽ.' },
            { bookId: 'BOK048', buyerId: 'USR011', rating: 5, comment: 'Phần phát âm so sánh các cặp âm tối nghĩa (minimal pairs) rất trực quan, nghe audio phân biệt rõ ràng.' },
            { bookId: 'BOK097', buyerId: 'USR012', rating: 5, comment: 'Rất hữu ích cho người đi làm cần viết email tiếng Anh cho đối tác và sếp nước ngoài.' }
        ];

        let reviewCount = 0;
        for (const rev of englishReviews) {
            await connection.query(
                `INSERT INTO Review (Book_ID, Buyer_ID, Rating, Date_created, Review_content) VALUES (?, ?, ?, CURDATE(), ?)`,
                [rev.bookId, rev.buyerId, rev.rating, rev.comment]
            );
            reviewCount++;
        }
        console.log(`[3/3] Đã bổ sung thành công ${reviewCount} đánh giá chất lượng cao cho sách tiếng Anh.`);

        await connection.commit();
        console.log('=== HOÀN TẤT SEED DỮ LIỆU THÀNH CÔNG 100% ===');
        process.exit(0);
    } catch (err) {
        await connection.rollback();
        console.error('Lỗi khi seed dữ liệu:', err);
        process.exit(1);
    } finally {
        connection.release();
    }
}

seedData();
