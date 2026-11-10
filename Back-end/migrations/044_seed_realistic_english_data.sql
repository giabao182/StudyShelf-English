-- Migration 044: Clean up non-English legacy search keywords and populate realistic English learning bookstore queries
-- Platform: StudyShelf English

DELETE FROM Search_History;
UPDATE ID_Sequence SET Next_Val = 1 WHERE Table_Name = 'Search_History';

-- Insert top English learning book search queries
INSERT INTO Search_History (Buyer_ID, Search_query, Search_date, Result_count) VALUES
('USR001', 'IELTS Cambridge Practice Tests', '2026-11-09 14:22:10', 16),
('USR002', 'English Grammar in Use Raymond Murphy', '2026-11-09 15:10:45', 12),
('USR003', 'Oxford Collocations Dictionary', '2026-11-08 11:05:30', 8),
('USR004', 'Luyện thi TOEIC 800+ cấp tốc', '2026-11-08 16:40:15', 14),
('USR005', 'Destination B1 B2 Grammar & Vocabulary', '2026-11-07 09:15:20', 10),
('USR006', 'English Vocabulary in Use Advanced', '2026-11-07 14:50:00', 9),
('USR007', 'Sách tiếng Anh giao tiếp cho người đi làm', '2026-11-06 10:30:12', 11),
('USR008', 'Phát âm tiếng Anh chuẩn Mỹ (Pronunciation in Use)', '2026-11-06 17:25:40', 7),
('USR009', 'Tự học IELTS 6.5 từ con số 0', '2026-11-05 13:12:05', 15),
('USR010', 'The Official Cambridge Guide to IELTS', '2026-11-05 19:44:33', 6),
('USR011', 'Hackers TOEIC Listening & Reading', '2026-11-04 08:20:10', 8),
('USR012', 'Collins Get Ready for IELTS', '2026-11-04 15:35:50', 8);

