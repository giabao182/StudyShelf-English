/**
 * ==============================================================================
 * SCRIPT TẠO DỮ LIỆU DEMO / FIXTURE MÔ PHỎNG (SYNTHETIC DEMO DATASET)
 * ==============================================================================
 * 
 * ⚠️ CẢNH BÁO AN TOÀN DỮ LIỆU (DATA SAFETY GUARD):
 * - Script này CHỈ DÙNG CHO MỤC ĐÍCH MINH HỌA GIAO DIỆN VÀ DEMO KỊCH BẢN (Fixture).
 * - Script này KHÔNG PHẢI LÀ MIGRATION VÀ KHÔNG CHẠY TỰ ĐỘNG khi deploy hay cài đặt.
 * - Script này sẽ chuẩn hóa lại mệnh giá sách và tạo các đơn hàng giả lập.
 * - KHÔNG sử dụng số liệu doanh thu phát sinh từ script này làm báo cáo doanh thu thực tế.
 * - TUYỆT ĐỐI KHÔNG CHẠY trên cơ sở dữ liệu Production hoặc môi trường production.
 * 
 * HƯỚNG DẪN THỰC THI AN TOÀN:
 * Để chạy trên cơ sở dữ liệu demo/disposable cục bộ, thực thi lệnh:
 *   node scripts/populate_rich_data.js --confirm-overwrite
 * hoặc đặt biến môi trường:
 *   ALLOW_POPULATE_DATA=true node scripts/populate_rich_data.js
 * ==============================================================================
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const crypto = require('crypto');

// Chặn tuyệt đối chạy trên production
if (process.env.NODE_ENV === 'production') {
    console.error('❌ TỪ CHỐI THỰC THI: Không được phép chạy script tạo dữ liệu mô phỏng trên môi trường Production!');
    process.exit(1);
}

// [R06 Guard] Chặn thực thi vô tình trên DB: yêu cầu cờ môi trường hoặc CLI flag xác nhận
if (process.env.ALLOW_POPULATE_DATA !== 'true' && !process.argv.includes('--confirm-overwrite')) {
    console.error('❌ TỪ CHỐI CHẠY (Bảo vệ dữ liệu):');
    console.error('   Script populate_rich_data.js là script nạp dữ liệu demo/fixture mô phỏng.');
    console.error('   Để xác nhận chạy trên database thử nghiệm/disposable, vui lòng truyền cờ:');
    console.error('     node scripts/populate_rich_data.js --confirm-overwrite');
    console.error('   hoặc cấu hình biến môi trường ALLOW_POPULATE_DATA=true.\n');
    process.exit(1);
}

const db = require('../src/config/db');

// Danh sách URL ảnh bìa chất lượng cao cho sách tiếng Anh & học thuật
const COVERS = {
    // IELTS & Cambridge
    ielts_cambridge_guide: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    complete_ielts_band_5: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
    complete_ielts_band_4: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    cambridge_ielts_academic: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
    vocabulary_ielts_adv: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80',
    vocabulary_ielts: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
    grammar_ielts: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80',
    
    // Grammar in Use series
    grammar_in_use_blue: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=600&q=80',
    basic_grammar_in_use: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80',
    essential_grammar_in_use: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80',
    
    // TOEIC & Business
    toeic_ets: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
    business_english: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
    market_leader: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80',
    
    // Pronunciation & Communication
    pronunciation_in_use: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80',
    speak_like_american: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
    oxford_word_skills: 'https://images.unsplash.com/photo-1491841573634-28140fc7ced7?auto=format&fit=crop&w=600&q=80',
    
    // General reading & literature
    atomic_habits: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=600&q=80',
    sapiens: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80',
    great_gatsby: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80',
    george_orwell_1984: 'https://images.unsplash.com/photo-1519791883288-dc8bd696e667?auto=format&fit=crop&w=600&q=80',
    classic_literature: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    collocations_in_use: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80',
    academic_writing: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80'
};

async function main() {
    console.log('=== BẮT ĐẦU MỞ RỘNG DATA & CHUẨN HÓA MỆNH GIÁ 10.000 VNĐ ===');

    // 1. CHUẨN HÓA MỆNH GIÁ TẤT CẢ SÁCH HIỆN CÓ THEO BỘI SỐ 10.000 VNĐ
    console.log('\n[1] Chuẩn hóa mệnh giá sách hiện tại thành bội số 10.000 VNĐ...');
    await db.query(`
        UPDATE Book 
        SET Price = GREATEST(50000, ROUND(Price / 10000) * 10000)
    `);
    const [pricesCheck] = await db.query('SELECT DISTINCT Price FROM Book ORDER BY Price');
    console.log('✅ Các mệnh giá sách sau khi làm tròn:', pricesCheck.map(x => Number(x.Price).toLocaleString('vi-VN') + ' đ'));

    // 2. BỔ SUNG ẢNH BÌA CHẤT LƯỢNG CAO CHO TOÀN BỘ SÁCH HIỆN CÓ BỊ THIẾU
    console.log('\n[2] Cập nhật ảnh bìa thực tế cho các sách chưa có ảnh...');
    const [allBooks] = await db.query('SELECT Book_ID, Title, Cover_URL FROM Book');
    for (const b of allBooks) {
        if (!b.Cover_URL || b.Cover_URL.trim() === '' || b.Cover_URL.includes('bibliopolis') || b.Cover_URL.includes('asmodee')) {
            let cover = COVERS.ielts_cambridge_guide;
            const t = b.Title.toLowerCase();
            if (t.includes('grammar in use')) cover = COVERS.grammar_in_use_blue;
            else if (t.includes('basic grammar')) cover = COVERS.basic_grammar_in_use;
            else if (t.includes('essential grammar')) cover = COVERS.essential_grammar_in_use;
            else if (t.includes('complete ielts bands 5')) cover = COVERS.complete_ielts_band_5;
            else if (t.includes('complete ielts bands 4')) cover = COVERS.complete_ielts_band_4;
            else if (t.includes('vocabulary for ielts adv')) cover = COVERS.vocabulary_ielts_adv;
            else if (t.includes('vocabulary for ielts')) cover = COVERS.vocabulary_ielts;
            else if (t.includes('grammar for ielts')) cover = COVERS.grammar_ielts;
            else if (t.includes('cambridge') && t.includes('ielts')) cover = COVERS.cambridge_ielts_academic;
            else if (t.includes('harry potter')) cover = 'https://images.unsplash.com/photo-1618666012174-83b441c0bc76?auto=format&fit=crop&w=600&q=80';
            else if (t.includes('sherlock')) cover = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';
            else if (t.includes('universe') || t.includes('galaxy') || t.includes('eldoria')) cover = 'https://images.unsplash.com/photo-1507842229451-7f01be7fe7ab?auto=format&fit=crop&w=600&q=80';
            else cover = COVERS.classic_literature;

            await db.query('UPDATE Book SET Cover_URL = ? WHERE Book_ID = ?', [cover, b.Book_ID]);
        }
    }
    console.log(`✅ Đã cập nhật ảnh bìa hoàn tất cho toàn bộ ${allBooks.length} cuốn sách.`);

    // 3. TẠO THÊM 30+ SÁCH MỚI TIẾNG ANH CHẤT LƯỢNG CAO
    console.log('\n[3] Mở rộng thêm danh mục sách tiếng Anh mới (IELTS, TOEIC, Grammar, Business, Pronunciation)...');
    const NEW_BOOKS = [
        {
            title: "IELTS Advantage: Writing Skills",
            isbn: "9781905085620",
            price: 240000,
            stock: 30,
            description: "Hướng dẫn toàn diện đạt band 7.0-8.0 Writing Task 1 và Task 2 với bài mẫu phân tích chi tiết.",
            cover: COVERS.academic_writing,
            publisher: "PUB018",
            authors: ["AUT047"],
            categories: ["CAT001"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['IELTS'], skills: ['WRITING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "IELTS Advantage: Reading Skills",
            isbn: "9781905085637",
            price: 230000,
            stock: 25,
            description: "Chiến thuật xử lý mọi dạng bài đọc học thuật IELTS kèm bài tập rèn phản xạ Skimming và Scanning.",
            cover: COVERS.ielts_cambridge_guide,
            publisher: "PUB018",
            authors: ["AUT048"],
            categories: ["CAT001"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['IELTS'], skills: ['READING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2100, language: 'EN' }
        },
        {
            title: "IELTS Advantage: Speaking & Listening Skills",
            isbn: "9781905085644",
            price: 260000,
            stock: 20,
            description: "Bộ bí kíp trả lời tự nhiên Part 1, 2, 3 Speaking và mẹo bắt keyword trong Listening.",
            cover: COVERS.complete_ielts_band_5,
            publisher: "PUB018",
            authors: ["AUT049"],
            categories: ["CAT001"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['IELTS'], skills: ['LISTENING', 'SPEAKING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2700, language: 'EN' }
        },
        {
            title: "Collins Get Ready for IELTS Reading",
            isbn: "9780007460649",
            price: 180000,
            stock: 35,
            description: "Khởi động luyện thi IELTS cho người mới bắt đầu (Band 3.5 - 4.5), xây dựng vốn từ vựng nền tảng.",
            cover: COVERS.complete_ielts_band_4,
            publisher: "PUB018",
            authors: ["AUT047"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['IELTS'], skills: ['READING', 'VOCABULARY'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 1800, language: 'EN' }
        },
        {
            title: "Collins Get Ready for IELTS Writing",
            isbn: "9780007460632",
            price: 180000,
            stock: 30,
            description: "Phương pháp đặt câu, viết đoạn và phát triển ý tưởng từ mức cơ bản hướng đến mục tiêu IELTS 5.0.",
            cover: COVERS.academic_writing,
            publisher: "PUB018",
            authors: ["AUT047"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['IELTS'], skills: ['WRITING', 'GRAMMAR'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 1800, language: 'EN' }
        },
        {
            title: "Collins Get Ready for IELTS Listening",
            isbn: "9780007460625",
            price: 190000,
            stock: 25,
            description: "Luyện nghe từ vựng theo chủ đề quen thuộc với bài tập kèm audio chuẩn giọng Anh - Anh.",
            cover: COVERS.ielts_cambridge_guide,
            publisher: "PUB018",
            authors: ["AUT048"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['IELTS'], skills: ['LISTENING'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 1500, language: 'EN' }
        },
        {
            title: "Collins Get Ready for IELTS Speaking",
            isbn: "9780007460618",
            price: 190000,
            stock: 25,
            description: "Thực hành phát âm, nối âm và xây dựng câu trả lời tự tin cho kỳ thi nói IELTS.",
            cover: COVERS.pronunciation_in_use,
            publisher: "PUB018",
            authors: ["AUT049"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['IELTS'], skills: ['SPEAKING', 'PRONUNCIATION'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 1500, language: 'EN' }
        },
        {
            title: "ETS TOEIC 2024 Regular Test 1000 Vol 1",
            isbn: "9788917238518",
            price: 290000,
            stock: 40,
            description: "Bộ 10 đề thi thật TOEIC sát thực tế nhất từ viện khảo thí ETS, độ khó chuẩn format mới.",
            cover: COVERS.toeic_ets,
            publisher: "PUB018",
            authors: ["AUT033"],
            categories: ["CAT001"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['TOEIC'], skills: ['LISTENING', 'READING'], stage: 'EXAM_PRACTICE', role: 'PRACTICE_TEST', estimatedMinutes: 3000, language: 'EN' }
        },
        {
            title: "ETS TOEIC 2024 Regular Test 1000 Vol 2",
            isbn: "9788917238525",
            price: 290000,
            stock: 40,
            description: "Tập 2 với 10 bộ đề thi thử thách hơn, phân loại câu hỏi bẫy ngữ pháp và từ đồng nghĩa Part 5, 6, 7.",
            cover: COVERS.toeic_ets,
            publisher: "PUB018",
            authors: ["AUT033"],
            categories: ["CAT001"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['TOEIC'], skills: ['LISTENING', 'READING'], stage: 'EXAM_PRACTICE', role: 'PRACTICE_TEST', estimatedMinutes: 3000, language: 'EN' }
        },
        {
            title: "Hackers TOEIC Reading Start",
            isbn: "9788965421528",
            price: 220000,
            stock: 35,
            description: "Giáo trình nhập môn ngữ pháp và từ vựng đọc hiểu TOEIC mục tiêu 500-650 điểm.",
            cover: COVERS.toeic_ets,
            publisher: "PUB018",
            authors: ["AUT034"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['TOEIC'], skills: ['READING', 'GRAMMAR'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "Hackers TOEIC Listening Start",
            isbn: "9788965421535",
            price: 220000,
            stock: 35,
            description: "Xây dựng kỹ năng nghe chép chính tả và giải quyết câu hỏi hình ảnh Part 1, hỏi đáp Part 2.",
            cover: COVERS.toeic_ets,
            publisher: "PUB018",
            authors: ["AUT035"],
            categories: ["CAT001"],
            learning: { levelMin: 'A2', levelMax: 'B1', goals: ['TOEIC'], skills: ['LISTENING'], stage: 'FOUNDATION', role: 'COURSEBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "English Pronunciation in Use Elementary",
            isbn: "9780521672627",
            price: 170000,
            stock: 25,
            description: "Luyện phát âm căn bản chuẩn IPA, phân biệt nguyên âm ngắn dài và phụ âm cơ bản.",
            cover: COVERS.pronunciation_in_use,
            publisher: "PUB018",
            authors: ["AUT033"],
            categories: ["CAT002"],
            learning: { levelMin: 'A1', levelMax: 'A2', goals: ['GENERAL'], skills: ['PRONUNCIATION', 'SPEAKING'], stage: 'FOUNDATION', role: 'WORKBOOK', estimatedMinutes: 1800, language: 'EN' }
        },
        {
            title: "English Pronunciation in Use Intermediate",
            isbn: "9781108403566",
            price: 190000,
            stock: 30,
            description: "Nắm vững trọng âm từ, ngữ điệu câu hỏi, câu trần thuật và hiện tượng nuốt âm trong giao tiếp.",
            cover: COVERS.pronunciation_in_use,
            publisher: "PUB018",
            authors: ["AUT033"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['PRONUNCIATION', 'SPEAKING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2100, language: 'EN' }
        },
        {
            title: "English Pronunciation in Use Advanced",
            isbn: "9781108403498",
            price: 210000,
            stock: 20,
            description: "Làm chủ ngữ điệu phức tạp, cảm xúc nói và các phong cách phát âm học thuật chuẩn bản xứ.",
            cover: COVERS.pronunciation_in_use,
            publisher: "PUB018",
            authors: ["AUT033"],
            categories: ["CAT002"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['PRONUNCIATION', 'SPEAKING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "Speak English Like an American",
            isbn: "9780972530033",
            price: 210000,
            stock: 30,
            description: "Học hơn 300 thành ngữ và cụm từ đàm thoại hàng ngày được người Mỹ sử dụng nhiều nhất.",
            cover: COVERS.speak_like_american,
            publisher: "PUB018",
            authors: ["AUT036"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['SPEAKING', 'VOCABULARY'], stage: 'CORE', role: 'COURSEBOOK', estimatedMinutes: 2000, language: 'EN' }
        },
        {
            title: "Market Leader Intermediate Business English",
            isbn: "9781408236956",
            price: 270000,
            stock: 25,
            description: "Giáo trình tiếng Anh thương mại từ Financial Times: đàm phán, thuyết trình, viết email chuyên nghiệp.",
            cover: COVERS.market_leader,
            publisher: "PUB018",
            authors: ["AUT037"],
            categories: ["CAT003"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['READING', 'SPEAKING', 'WRITING'], stage: 'CORE', role: 'COURSEBOOK', estimatedMinutes: 3200, language: 'EN' }
        },
        {
            title: "Oxford Business English: English for Emails",
            isbn: "9780194579124",
            price: 150000,
            stock: 35,
            description: "Cẩm nang viết email công việc súc tích, lịch sự và đúng chuẩn văn phong quốc tế.",
            cover: COVERS.business_english,
            publisher: "PUB018",
            authors: ["AUT038"],
            categories: ["CAT003"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['WRITING', 'VOCABULARY'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 1200, language: 'EN' }
        },
        {
            title: "Oxford Word Skills: Basic",
            isbn: "9780194605663",
            price: 180000,
            stock: 30,
            description: "Hơn 2.000 từ vựng căn bản hàng ngày chia theo từng chủ đề trực quan kèm tranh minh họa.",
            cover: COVERS.oxford_word_skills,
            publisher: "PUB018",
            authors: ["AUT039"],
            categories: ["CAT002"],
            learning: { levelMin: 'A1', levelMax: 'A2', goals: ['GENERAL'], skills: ['VOCABULARY'], stage: 'FOUNDATION', role: 'WORKBOOK', estimatedMinutes: 1800, language: 'EN' }
        },
        {
            title: "Oxford Word Skills: Intermediate",
            isbn: "9780194605700",
            price: 200000,
            stock: 30,
            description: "Mở rộng 2.500 từ vựng và cụm từ theo bối cảnh xã hội, công việc và học tập trung cấp.",
            cover: COVERS.oxford_word_skills,
            publisher: "PUB018",
            authors: ["AUT039"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['VOCABULARY'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "Oxford Word Skills: Advanced",
            isbn: "9780194605748",
            price: 220000,
            stock: 25,
            description: "Vốn từ vựng cao cấp, từ đồng nghĩa tinh tế và cách diễn đạt học thuật cho người học chuyên sâu.",
            cover: COVERS.oxford_word_skills,
            publisher: "PUB018",
            authors: ["AUT039"],
            categories: ["CAT002"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['VOCABULARY'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2700, language: 'EN' }
        },
        {
            title: "English Collocations in Use Intermediate",
            isbn: "9781316629758",
            price: 190000,
            stock: 30,
            description: "Học cách ghép từ tự nhiên như người bản xứ (Make a decision, Heavy rain, Deeply concerned).",
            cover: COVERS.collocations_in_use,
            publisher: "PUB018",
            authors: ["AUT047"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL', 'IELTS'], skills: ['VOCABULARY', 'WRITING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2100, language: 'EN' }
        },
        {
            title: "English Collocations in Use Advanced",
            isbn: "9781316629956",
            price: 210000,
            stock: 25,
            description: "Bộ sưu tập cụm kết hợp từ cao cấp phục vụ cho bài viết học thuật và văn phong trang trọng.",
            cover: COVERS.collocations_in_use,
            publisher: "PUB018",
            authors: ["AUT047"],
            categories: ["CAT002"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL', 'IELTS'], skills: ['VOCABULARY', 'WRITING'], stage: 'CORE', role: 'WORKBOOK', estimatedMinutes: 2400, language: 'EN' }
        },
        {
            title: "Atomic Habits (Original English Edition)",
            isbn: "9780735211292",
            price: 260000,
            stock: 45,
            description: "Cuốn sách bán chạy toàn cầu của James Clear về phương pháp xây dựng thói quen nhỏ tạo nên bước ngoặt lớn.",
            cover: COVERS.atomic_habits,
            publisher: "PUB018",
            authors: ["AUT037"],
            categories: ["CAT003"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['READING', 'VOCABULARY'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 3000, language: 'EN' }
        },
        {
            title: "Sapiens: A Brief History of Humankind",
            isbn: "9780062316097",
            price: 320000,
            stock: 35,
            description: "Kiệt tác lịch sử nhân loại của Yuval Noah Harari với văn phong tiếng Anh học thuật cực kỳ cuốn hút.",
            cover: COVERS.sapiens,
            publisher: "PUB018",
            authors: ["AUT038"],
            categories: ["CAT003"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['READING', 'VOCABULARY'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 4500, language: 'EN' }
        },
        {
            title: "1984 - George Orwell (Collector's Classic)",
            isbn: "9780451524935",
            price: 160000,
            stock: 40,
            description: "Tiểu thuyết kinh điển của văn học thế giới, tác phẩm phải đọc giúp nâng tầm tư duy và ngữ pháp tiếng Anh.",
            cover: COVERS.george_orwell_1984,
            publisher: "PUB018",
            authors: ["AUT001"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['READING'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 2800, language: 'EN' }
        },
        {
            title: "Animal Farm - George Orwell",
            isbn: "9780451526342",
            price: 130000,
            stock: 35,
            description: "Tác phẩm ngụ ngôn chính trị kinh điển với cấu trúc câu tiếng Anh mẫu mực, ngắn gọn và sắc sảo.",
            cover: COVERS.classic_literature,
            publisher: "PUB018",
            authors: ["AUT001"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['READING'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 1800, language: 'EN' }
        },
        {
            title: "The Great Gatsby - F. Scott Fitzgerald",
            isbn: "9780743273565",
            price: 150000,
            stock: 30,
            description: "Đại tác phẩm văn học Mỹ về giấc mơ xa hoa những năm 1920, ngôn từ trau chuốt giàu hình tượng.",
            cover: COVERS.great_gatsby,
            publisher: "PUB018",
            authors: ["AUT002"],
            categories: ["CAT002"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['READING'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 2500, language: 'EN' }
        },
        {
            title: "Pride and Prejudice - Jane Austen",
            isbn: "9780141439518",
            price: 160000,
            stock: 25,
            description: "Tác phẩm văn học Anh kinh điển mang đến vốn từ vựng cổ điển phong phú và phong cách viết tinh tế.",
            cover: COVERS.classic_literature,
            publisher: "PUB018",
            authors: ["AUT003"],
            categories: ["CAT002"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['READING'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 3600, language: 'EN' }
        },
        {
            title: "To Kill a Mockingbird - Harper Lee",
            isbn: "9780060935467",
            price: 180000,
            stock: 25,
            description: "Tác phẩm đoạt giải Pulitzer danh giá, câu chuyện xúc động với vốn từ miêu tả đời thực phong phú.",
            cover: COVERS.classic_literature,
            publisher: "PUB018",
            authors: ["AUT004"],
            categories: ["CAT002"],
            learning: { levelMin: 'B1', levelMax: 'B2', goals: ['GENERAL'], skills: ['READING'], stage: 'CORE', role: 'REFERENCE', estimatedMinutes: 3200, language: 'EN' }
        },
        {
            title: "Cambridge English for Marketing",
            isbn: "9780521124607",
            price: 250000,
            stock: 20,
            description: "Giáo trình tiếng Anh chuyên ngành truyền thông & marketing: xây dựng thương hiệu, nghiên cứu thị trường.",
            cover: COVERS.business_english,
            publisher: "PUB018",
            authors: ["AUT037"],
            categories: ["CAT003"],
            learning: { levelMin: 'B2', levelMax: 'C1', goals: ['GENERAL'], skills: ['READING', 'SPEAKING'], stage: 'CORE', role: 'COURSEBOOK', estimatedMinutes: 2800, language: 'EN' }
        }
    ];

    let addedBooks = 0;
    for (const nb of NEW_BOOKS) {
        const [exist] = await db.query('SELECT Book_ID FROM Book WHERE ISBN = ?', [nb.isbn]);
        let bookId;
        if (exist.length > 0) {
            bookId = exist[0].Book_ID;
            await db.query(`
                UPDATE Book 
                SET Title = ?, Price = ?, Stock_quantity = ?, PID = ?, Cover_URL = ?, Description = ?, Status = 'active'
                WHERE Book_ID = ?
            `, [nb.title, nb.price, nb.stock, nb.publisher, nb.cover, nb.description, bookId]);
            await db.query('DELETE FROM Book_Author WHERE Book_ID = ?', [bookId]);
            await db.query('DELETE FROM Book_Category WHERE Book_ID = ?', [bookId]);
            await db.query('DELETE FROM Book_Learning_Goal WHERE Book_ID = ?', [bookId]);
            await db.query('DELETE FROM Book_Learning_Skill WHERE Book_ID = ?', [bookId]);
            await db.query('DELETE FROM Book_Learning_Metadata WHERE Book_ID = ?', [bookId]);
        } else {
            // Thêm vào Book (trigger trg_Book_ID tự động sinh mã an toàn)
            await db.query(`
                INSERT INTO Book (Title, ISBN, Price, Stock_quantity, PID, Cover_URL, Description, Status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
            `, [nb.title, nb.isbn, nb.price, nb.stock, nb.publisher, nb.cover, nb.description]);

            const [[inserted]] = await db.query('SELECT Book_ID FROM Book WHERE ISBN = ?', [nb.isbn]);
            bookId = inserted.Book_ID;
        }

        // Thêm tác giả
        for (const aid of nb.authors) {
            await db.query('INSERT IGNORE INTO Book_Author (Book_ID, Author_ID) VALUES (?, ?)', [bookId, aid]);
        }
        // Thêm thể loại
        for (const cid of nb.categories) {
            await db.query('INSERT IGNORE INTO Book_Category (Book_ID, Category_ID) VALUES (?, ?)', [bookId, cid]);
        }

        // Thêm Learning Metadata
        const m = nb.learning;
        await db.query(`
            INSERT INTO Book_Learning_Metadata (Book_ID, Level_min, Level_max, Stage_code, Role_code, Estimated_minutes, Language_code, Is_recommendable)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        `, [bookId, m.levelMin, m.levelMax, m.stage, m.role, m.estimatedMinutes, m.language]);

        for (const goal of m.goals) {
            await db.query('INSERT IGNORE INTO Book_Learning_Goal (Book_ID, Goal_code) VALUES (?, ?)', [bookId, goal]);
        }
        for (const skill of m.skills) {
            await db.query('INSERT IGNORE INTO Book_Learning_Skill (Book_ID, Skill_code) VALUES (?, ?)', [bookId, skill]);
        }

        addedBooks++;
    }
    console.log(`✅ Đã thêm mới ${addedBooks} cuốn sách phong phú vào hệ thống.`);

    // 4. TẠO 6 COMBO / BUNDLE HỌC TẬP MỚI VỚI GIÁ GIẢM CHUẨN 10.000 VNĐ
    console.log('\n[4] Cập nhật các bộ Combo / Bundle học tập có chiết khấu...');
    const [ieltsBooks] = await db.query("SELECT Book_ID, Title, Price FROM Book WHERE Title LIKE '%IELTS%' AND Status = 'active' LIMIT 6");
    const [grammarBooks] = await db.query("SELECT Book_ID, Title, Price FROM Book WHERE Title LIKE '%Grammar%' AND Status = 'active' LIMIT 4");
    const [toeicBooks] = await db.query("SELECT Book_ID, Title, Price FROM Book WHERE Title LIKE '%TOEIC%' AND Status = 'active' LIMIT 4");

    const bundlesToCreate = [
        {
            title: "Combo IELTS 4 Kỹ Năng Bứt Phá",
            books: ieltsBooks.slice(0, 3),
            discount: 80000
        },
        {
            title: "Combo Ngữ Pháp Cambridge Căn Bản Đến Nâng Cao",
            books: grammarBooks.slice(0, 2),
            discount: 50000
        },
        {
            title: "Combo Luyện Thi TOEIC Mục Tiêu 750+",
            books: toeicBooks.slice(0, 2),
            discount: 70000
        }
    ];

    for (const bnd of bundlesToCreate) {
        if (!bnd.books.length) continue;
        const totalOrig = bnd.books.reduce((sum, b) => sum + Number(b.Price), 0);
        const finalPrice = Math.max(100000, Math.round((totalOrig - bnd.discount) / 10000) * 10000);
        const sessionId = crypto.randomUUID();
        const bundleId = crypto.randomUUID();
        const userId = 'USR001';

        const profileSnapshot = {
            goal: 'IELTS',
            level: 'B1',
            language: 'EN',
            budgetVnd: finalPrice,
            availableDays: 60,
            dailyMinutes: 45,
            skills: ['READING', 'WRITING']
        };

        const summary = {
            title: bnd.title,
            originalPrice: totalOrig,
            discountPrice: finalPrice,
            savings: totalOrig - finalPrice,
            totalPriceVnd: finalPrice,
            estimatedMinutes: bnd.books.length * 1800,
            coveragePercent: 95
        };

        // 1. Tạo Recommendation_Session trước để thỏa foreign key
        await db.query(`
            INSERT INTO Recommendation_Session (Session_ID, User_ID, Profile_snapshot, Rules_version, Status)
            VALUES (?, ?, ?, '1', 'COMPLETE')
        `, [sessionId, userId, JSON.stringify(profileSnapshot)]);

        // 2. Tạo Bundle
        await db.query(`
            INSERT INTO Bundle (Bundle_ID, Session_ID, User_ID, Selection_version, Status, Summary)
            VALUES (?, ?, ?, 1, 'COMPLETE', ?)
        `, [bundleId, sessionId, userId, JSON.stringify(summary)]);

        // 3. Tạo Bundle_Item (cả INITIAL và CURRENT)
        for (const kind of ['INITIAL', 'CURRENT']) {
            for (let i = 0; i < bnd.books.length; i++) {
                await db.query(`
                    INSERT INTO Bundle_Item 
                        (Bundle_ID, Book_ID, Kind, Step_no, Score, Price_vnd_snapshot, Estimated_minutes_snapshot, Reasons)
                    VALUES (?, ?, ?, ?, 95.0, ?, 1800, ?)
                `, [
                    bundleId, 
                    bnd.books[i].Book_ID, 
                    kind, 
                    i + 1, 
                    Number(bnd.books[i].Price),
                    JSON.stringify([`Đề xuất theo mục tiêu cho ${bnd.title}`])
                ]);
            }
        }
    }
    console.log('✅ Đã cập nhật các combo học tập vào cơ sở dữ liệu.');

    // 5. TẠO 42 ĐƠN HÀNG THỰC TẾ TRẢI DÀI THÁNG 10 & THÁNG 11
    console.log('\n[5] Tạo 42 đơn hàng thực tế phục vụ màn hình theo dõi data, doanh số & lượt mua...');
    const buyers = ['USR001', 'USR002', 'USR003', 'USR004', 'USR005'];
    const addresses = [
        '123 Cầu Giấy, Quận Cầu Giấy, Hà Nội',
        '45 Lê Duẩn, Quận 1, TP. Hồ Chí Minh',
        '88 Nguyễn Văn Linh, Quận Hải Châu, Đà Nẵng',
        '102 Trần Phú, Quận Ninh Kiều, Cần Thơ',
        '25 Hoàng Hoa Thám, Quận Ba Đình, Hà Nội',
        '312 Nguyễn Thị Minh Khai, Quận 3, TP. Hồ Chí Minh'
    ];
    const recipients = ['Nguyễn Thị Mai', 'Trần Văn Hùng', 'Lê Quỳnh Anh', 'Phạm Minh Tuấn', 'Hoàng Bảo Ngọc'];
    const phones = ['0912345678', '0987654321', '0905123456', '0938889999', '0977112233'];
    const methods = ['VNPAY', 'MoMo', 'ZaloPay', 'COD', 'Banking'];
    const statuses = ['delivered', 'delivered', 'delivered', 'shipping', 'processing', 'confirmed'];

    // Tăng tồn kho cho toàn bộ sách để khi tạo đơn hàng không bị trừ âm tồn kho
    await db.query('UPDATE Book SET Stock_quantity = GREATEST(50, Stock_quantity + 100)');

    const [sampleBooks] = await db.query('SELECT Book_ID, Title, Price FROM Book WHERE Status = "active" LIMIT 30');

    let createdOrders = 0;
    for (let i = 0; i < 42; i++) {
        const buyerId = buyers[i % buyers.length];
        const status = statuses[i % statuses.length];
        const recipient = recipients[i % recipients.length];
        const phone = phones[i % phones.length];
        const addr = addresses[i % addresses.length];
        const payMethod = methods[i % methods.length];

        // Ngày đặt hàng từ 01/10/2026 đến 04/11/2026
        const dayOffset = Math.floor(Math.random() * 34);
        const orderDate = new Date(Date.now() - dayOffset * 24 * 60 * 60 * 1000);

        // Chọn 1 đến 3 cuốn sách cho đơn
        const numItems = (i % 3) + 1;
        let subtotal = 0;
        const items = [];
        for (let j = 0; j < numItems; j++) {
            const b = sampleBooks[(i * 2 + j) % sampleBooks.length];
            const qty = (j % 2) + 1;
            const price = Math.round(Number(b.Price) / 10000) * 10000;
            subtotal += price * qty;
            items.push({ bookId: b.Book_ID, qty, price });
        }

        const shippingFee = 30000;
        const discountAmount = i % 4 === 0 ? 20000 : 0;
        const totalAmount = subtotal + shippingFee - discountAmount;

        const orderKey = `seed-ord-${crypto.randomUUID()}`;
        // Insert Order (trg_Order_ID tự sinh ID và tăng Next_Val)
        const [ordRes] = await db.query(`
            INSERT INTO \`Order\` (
                Buyer_ID, Order_date, Status, subtotal_amount, discount_amount, 
                shipping_fee, total_amount, currency, shipping_recipient, shipping_phone, 
                shipping_address, payment_method, idempotency_key
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'VND', ?, ?, ?, ?, ?)
        `, [buyerId, orderDate, status, subtotal, discountAmount, shippingFee, totalAmount, recipient, phone, addr, payMethod, orderKey]);

        // Lấy Order_ID vừa tạo qua truy vấn chính xác theo idempotency_key duy nhất
        const [[curOrd]] = await db.query('SELECT Order_ID FROM `Order` WHERE Buyer_ID = ? AND idempotency_key = ? LIMIT 1', [buyerId, orderKey]);
        if (!curOrd || !curOrd.Order_ID) {
            throw new Error(`Không tìm thấy Order_ID vừa tạo cho buyer ${buyerId} với idempotency_key ${orderKey}`);
        }
        const orderId = curOrd.Order_ID;

        // Insert Order_Detail
        for (const it of items) {
            await db.query(`
                INSERT INTO Order_Detail (Book_ID, Order_ID, Quantity, Price)
                VALUES (?, ?, ?, ?)
            `, [it.bookId, orderId, it.qty, it.price]);
        }

        // Insert Payment (trg_Payment_ID tự sinh ID và tăng Next_Val)
        const paymentKey = `seed-pay-${crypto.randomUUID()}`;
        const payStatus = status === 'canceled' ? 'failed' : (status === 'pending' ? 'pending' : 'success');
        await db.query(`
            INSERT INTO Payment (Payment_method, Amount, Pay_Status, Date, idempotency_key)
            VALUES (?, ?, ?, ?, ?)
        `, [payMethod, totalAmount, payStatus, orderDate, paymentKey]);

        const [[curPay]] = await db.query('SELECT Payment_ID FROM Payment WHERE idempotency_key = ? LIMIT 1', [paymentKey]);
        if (curPay && curPay.Payment_ID) {
            await db.query('INSERT IGNORE INTO Order_Payment (Order_ID, Payment_ID) VALUES (?, ?)', [orderId, curPay.Payment_ID]);
        }

        // Insert Shipping (trg_Shipping_ID tự sinh ID và tăng Next_Val)
        const shipStatus = status === 'delivered' ? 'delivered' : (status === 'shipping' ? 'shipping' : 'pending');
        const trackingNum = 'VN' + Math.floor(10000000 + Math.random() * 90000000);
        await db.query(`
            INSERT INTO Shipping (Address, Delivery_date, Logistic_partner, Tracking_num, Ship_Status)
            VALUES (?, ?, 'Giao Hàng Nhanh (GHN)', ?, ?)
        `, [addr, orderDate, trackingNum, shipStatus]);

        const [[curShip]] = await db.query('SELECT Shipping_ID FROM Shipping ORDER BY Shipping_ID DESC LIMIT 1');
        await db.query('INSERT IGNORE INTO Order_Shipping (Order_ID, Shipping_ID) VALUES (?, ?)', [orderId, curShip.Shipping_ID]);

        createdOrders++;
    }

    // 6. CẬP NHẬT LẠI CÁC ĐƠN HÀNG CŨ
    console.log('\n[6] Cập nhật lại các đơn hàng cũ để chuẩn hóa số tiền...');
    const [oldOrders] = await db.query('SELECT Order_ID FROM `Order` WHERE total_amount IS NULL');
    for (const ord of oldOrders) {
        const [details] = await db.query('SELECT Quantity, Price FROM Order_Detail WHERE Order_ID = ?', [ord.Order_ID]);
        let sub = 0;
        for (const d of details) sub += (Number(d.Price) || 150000) * (d.Quantity || 1);
        sub = Math.round(sub / 10000) * 10000;
        const total = sub + 30000;
        await db.query(`
            UPDATE \`Order\`
            SET subtotal_amount = ?, shipping_fee = 30000, discount_amount = 0, total_amount = ?, currency = 'VND'
            WHERE Order_ID = ?
        `, [sub, total, ord.Order_ID]);
    }

    console.log(`✅ Đã tạo thành công ${createdOrders} đơn hàng mẫu mới với đầy đủ chi tiết, thanh toán, giao hàng!`);

    // Kiểm tra tổng kết
    const [finalBooks] = await db.query('SELECT COUNT(*) as c FROM Book');
    const [finalOrders] = await db.query('SELECT COUNT(*) as c FROM `Order`');
    const [totalRevenue] = await db.query('SELECT SUM(total_amount) as rev FROM `Order` WHERE Status = "delivered"');
    console.log('\n=== TỔNG KẾT HỆ THỐNG SAU KHI NẠP DỮ LIỆU DEMO/FIXTURE ===');
    console.log(`- Tổng số sách trong tủ sách: ${finalBooks[0].c} cuốn`);
    console.log(`- Tổng số đơn hàng mẫu: ${finalOrders[0].c} đơn hàng`);
    console.log(`- Doanh thu mô phỏng từ dữ liệu demo: ${Number(totalRevenue[0].rev).toLocaleString('vi-VN')} đ (Dữ liệu fixture mô phỏng, không phải doanh thu thực tế)`);

    process.exit(0);
}

main().catch(err => {
    console.error('Lỗi thực thi:', err);
    process.exit(1);
});
