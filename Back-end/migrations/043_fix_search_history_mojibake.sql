-- 043_fix_search_history_mojibake.sql
-- Fix legacy character encoding mojibake in Search_History table for proper display

UPDATE Search_History 
SET Search_query = 'Lập trình Clean Code' 
WHERE Search_ID = 'SCH002' OR Search_query LIKE '%Clean Code%';

UPDATE Search_History 
SET Search_query = 'Truyện Kiều bản đẹp' 
WHERE Search_ID = 'SCH003' OR Search_query LIKE '%Ki%u%b%';

UPDATE Search_History 
SET Search_query = 'Sherlock Holmes giá rẻ' 
WHERE Search_ID = 'SCH004' OR Search_query LIKE '%Sherlock Holmes%';

UPDATE Search_History 
SET Search_query = 'Sách thiếu nhi Doraemon' 
WHERE Search_ID = 'SCH005' OR Search_query LIKE '%Doremon%' OR Search_query LIKE '%Doraemon%';

