# Hai lộ trình mẫu và quan hệ tiên quyết

Đây là khung biên tập dùng cho demo, không cam kết điểm thi hoặc nâng CEFR.
`Back-end/seeds/031_learning_paths.sql` dùng ID ổn định và không ghi đè template
đã tồn tại. Các kỹ năng gắn vào bước để mô tả nhu cầu; việc chọn combo theo profile
sẽ do PHONG-11 xử lý, không bắt buộc mua mọi sách trong bước.

| Template | Goal / đích tham khảo | Các bước và kỹ năng |
|---|---|---|
| `V1_GENERAL` | GENERAL / B1 | FOUNDATION: GRAMMAR, VOCABULARY, PRONUNCIATION → CORE: READING, LISTENING, WRITING, SPEAKING |
| `V1_IELTS` | IELTS / B2 | FOUNDATION: GRAMMAR, VOCABULARY, PRONUNCIATION → CORE: READING, LISTENING, WRITING, SPEAKING → EXAM_PRACTICE: bốn kỹ năng thi |

Stage cần vẫn tính theo profile và contract v1. Template không thay phép tính đó.
GENERAL chỉ hỗ trợ IELTS khi cả stage cần và stage sách đều FOUNDATION.

## Tiên quyết được chọn

Chỉ hai quan hệ bắt buộc được seed; ID được resolve bằng ISBN sau khi đã tạo sách:

| Sách phụ thuộc | Sách học trước | Căn cứ biên tập |
|---|---|---|
| Supplementary Exercises 5, ISBN `9781108457736` | English Grammar in Use 5, `9781108457651` | Frontmatter giới thiệu bài tập bổ sung cho giáo trình. Demo yêu cầu học phần giải thích trước phần luyện tập bổ sung |
| Essential Supplementary Exercises 3, `9781107480612` | Essential Grammar in Use 4, `9781107480551` | Frontmatter xác nhận đi cùng edition 4. Demo dùng sách chính làm nền trước bài tập |

Nguồn publisher xác nhận quan hệ bổ sung, **không tuyên bố bắt buộc mọi người phải
hoàn thành cả cuốn trước**. Yêu cầu học trước là quyết định biên tập trong demo,
cần review trước khi dùng thật. Không tạo chuỗi IELTS 11→12→…→20: các bộ đề có
thể luyện độc lập. Không ép mọi sách cùng series thành tiên quyết.

## Kiểm tra và thứ tự học

Seed dùng FK để chặn ISBN resolve không thành Book_ID; metadata API chặn tự trỏ
và chu trình trong transaction. Bộ test kiểm tra mọi liên kết trong CSV và chạy
closure trên catalog đã chuẩn hóa. DFS dùng stack không cắt ở 15 cạnh; chu trình
dài trả `PREREQUISITE_CYCLE`.

Sách đã học là điểm dừng. Tiên quyết chung chỉ cộng một lần; được khác goal/level
nhưng phải hợp ngôn ngữ, đủ metadata, active và còn hàng. Tổng tiền/phút và coverage
tính trên toàn tập đóng. Kahn dùng hàng đợi ưu tiên theo stage.rank → role.rank →
bookId tại **mỗi** lần chọn, kể cả sách vừa trở thành bậc vào 0.

Chạy `node Back-end/tests/learning-workflow.test.cjs` để kiểm tra seed/lộ trình,
tái chạy, dữ liệu đã chỉnh và rollback trên DB thử ngẫu nhiên. Không chạy SQL rời
trên DB ứng dụng; xem hướng dẫn API profile để mở preview an toàn.
