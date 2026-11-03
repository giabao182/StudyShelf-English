# API metadata học tập

API đọc taxonomy và đọc/ghi metadata sách. Giá, tồn kho và thông tin bán sách
không thuộc payload này. Các mã phân loại theo [quy tắc đề xuất](recommendation-rules.md).

## 1. Endpoint và quyền

Base URL ứng dụng: `http://localhost:3001/api`.

| Method | Path | Quyền | Response thành công |
|---|---|---|---|
| GET | `/learning/taxonomies` | Public | Object taxonomy |
| GET | `/admin/learning/taxonomies` | Admin | Object taxonomy đầy đủ, kể cả goal inactive |
| GET | `/admin/books/:bookId/learning-metadata` | Admin | `{bookId, learning}` |
| PUT | `/admin/books/:bookId/learning-metadata` | Admin | `{bookId, learning}` sau khi lưu |

Route admin dùng Bearer token và kiểm tra quyền từ bảng Administrator/Role.
Cờ `isAdmin` trong JWT không tự cấp quyền nếu user không còn trong bảng quản trị.
Book_ID phải có dạng `BOK001` (`^BOK[0-9]{3}$`). Sách tồn tại nhưng chưa có metadata
trả 200 với `learning: null`; sách không tồn tại trả 404.

## 2. LearningMetadata DTO và PUT

```json
{
  "levelMin": "A2",
  "levelMax": "B1",
  "goals": ["GENERAL"],
  "skills": ["READING"],
  "topics": ["SKIMMING_SCANNING"],
  "stage": "FOUNDATION",
  "role": "COURSEBOOK",
  "estimatedMinutes": 600,
  "language": "EN",
  "prerequisiteBookIds": [],
  "isRecommendable": true
}
```

PUT thay thế toàn bộ metadata và các quan hệ của sách:

| Field | Quy tắc |
|---|---|
| `levelMin`, `levelMax` | Bắt buộc; mã level tồn tại; rank min ≤ rank max |
| `goals`, `skills` | Bắt buộc; mảng mã tồn tại, không rỗng, không trùng |
| `topics` | Mặc định `[]`; mã tồn tại, không trùng; skill của topic phải có trong skills |
| `stage`, `role`, `language` | Bắt buộc; mã hợp lệ; EXAM_PRACTICE yêu cầu có goal IELTS |
| `estimatedMinutes` | Bắt buộc; số nguyên từ 1 đến 4294967295, không nhận chuỗi số |
| `prerequisiteBookIds` | Mặc định `[]`; ID hợp lệ, tồn tại, không trùng/tự trỏ/chu trình |
| `isRecommendable` | Mặc định true; chỉ nhận boolean |

Field ngoài danh sách, kể cả `priceVnd` và `stock`, trả 400. Không tự trim, ép kiểu
hoặc bỏ phần tử trùng. Admin có thể gắn goal inactive để chuẩn bị dữ liệu; điều
này không mở goal cho người học. Tiên quyết chưa có metadata vẫn được khai báo;
bộ lọc đề xuất phải kiểm tra đủ metadata của closure trước khi đề xuất thực tế.

PUT ghi metadata và thay thế các quan hệ trong cùng transaction. Khi lỗi, mọi
thay đổi trong transaction được rollback. Tất cả lần ghi qua model lấy khóa dòng
Learning_Stage FOUNDATION trước khi đọc đồ thị, rồi khóa các Book liên quan theo
ID tăng dần. Writer tiên quyết khác phải dùng cùng quy ước hoặc chạy khi ứng dụng
ngừng ghi; SQL thủ công bỏ qua quy ước này không được API bảo vệ khỏi race.

## 3. Taxonomy và điều kiện mở goal

Response có bảy mảng:

| Mảng | Cấu trúc từng mục |
|---|---|
| `levels`, `skills`, `stages`, `roles` | `{code, label, rank}` |
| `goals` | `{code, label, isActive}` |
| `topics` | `{code, label, skill}` |
| `languages` | `{code, label}` cho EN và EN_VI |

Thứ tự ổn định theo rank/mã. Public chỉ trả GENERAL/IELTS đang active và có:

- Ít nhất một sách có metadata phù hợp: được phép đề xuất, level hợp lệ, phút
  dương, ngôn ngữ hợp lệ, có skill; EXAM_PRACTICE phải có IELTS.
- Ít nhất một template active cùng goal, có bước được gắn skill.

Chưa đủ điều kiện trả `goals: []` với HTTP 200, không giả định dữ liệu đã hỗ trợ.
Không dùng giá/kho hiện tại để bật/tắt taxonomy. Bộ lọc đề xuất kiểm tra kho riêng.
Taxonomy admin trả tất cả mã, gồm TOEIC có `isActive: false`, để nhập dữ liệu.
Yêu cầu dataset tối thiểu và nghiệm thu theo goal vẫn cần được kiểm thử riêng;
API không có cờ xác nhận test đã chạy.

## 4. Helper cho catalog

```js
const { getMetadataForBooks } = require('../models/learningMetadataModel');

const metadata = await getMetadataForBooks(['BOK001', 'BOK002']);
// Ghép tại consumer; không đổi cấu trúc response catalog chỉ để dùng helper.
const learning = metadata.get('BOK001') ?? null;
```

```text
getMetadataForBooks(bookIds, { connection? } = {})
  -> Promise<Map<bookId, LearningMetadata>>
```

- Loại ID trùng; danh sách rỗng không query. ID sai trả lỗi validation.
- Đọc theo lô bằng năm SELECT, không query thêm theo từng sách.
- Không có metadata/không tồn tại: không có key trong Map. Bản ghi thiếu goal/skill
  vẫn có mảng rỗng; helper không tự bịa metadata để sách được đề xuất.
- Mảng goals/skills/topics/prerequisiteBookIds được sort; phút là number, flag là boolean.
- Có connection: không begin/commit/rollback/release transaction của caller.
- Không có connection: tự mở transaction đọc REPEATABLE READ và dọn connection,
  đảm bảo không trộn metadata cũ với quan hệ mới giữa hai lần SELECT.

## 5. Lỗi

```json
{
  "code": "VALIDATION_ERROR",
  "error": "Metadata học tập không hợp lệ.",
  "details": [{"field": "levelMax", "message": "levelMax không được thấp hơn levelMin."}]
}
```

| HTTP | Ý nghĩa |
|---|---|
| 400 | Sai input; details chỉ rõ field. Lỗi tiên quyết có code MISSING_PREREQUISITE hoặc PREREQUISITE_CYCLE trong details |
| 401 / 403 | Thiếu/sai token hoặc không phải admin; giữ lỗi middleware auth hiện có |
| 404 | BOOK_NOT_FOUND |
| 409 | METADATA_WRITE_CONFLICT: deadlock/lock timeout, có thể thử lại request |
| 500 | INTERNAL_ERROR: lỗi DB/hệ thống; không trả chi tiết SQL cho client |

## 6. Kiểm thử tự động trong gsurf

Từ thư mục gốc dự án, với MySQL local đang chạy:

```powershell
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
node Back-end/tests/learning-metadata.test.cjs
node Back-end/tests/recommendation-contract.test.cjs
node Back-end/tests/learning-migration.test.cjs
```

Test metadata tạo DB ngẫu nhiên `studyshelf_learning_test_*`, áp seed nền và 030,
khởi chạy Express trên cổng loopback riêng, dùng login/middleware thật rồi dọn DB
và server trong finally. Không ghi BookHubVN hay đổi cấu hình `.env` của ứng dụng.
Biến LEARNING_TEST_DB_HOST/PORT/USER/PASSWORD cho phép đổi server kiểm thử; mặc định
dùng MySQL Compose tại 127.0.0.1:3307 và tài khoản root demo.

## 7. Kiểm tra API thủ công trên DB thử riêng

Terminal thứ nhất, sau khi activate gsurf:

```powershell
$env:LEARNING_TEST_HTTP_PORT = '3104'
node Back-end/tests/learning-metadata.test.cjs --serve
```

Lệnh giữ server và DB thử cho tới Ctrl+C. Fixture có sẵn một sách GENERAL và
template để kiểm tra taxonomy; không thay thế seed dữ liệu production.

Terminal thứ hai:

```powershell
$metadataBase = 'http://127.0.0.1:3104/api'
$credentials = @{ username = 'alice_n'; password = 'Demo@123456' } | ConvertTo-Json
$session = Invoke-RestMethod -Method Post -Uri "$metadataBase/login" -ContentType 'application/json' -Body $credentials
$headers = @{ Authorization = "Bearer $($session.token)" }

Invoke-RestMethod -Uri "$metadataBase/learning/taxonomies"
Invoke-RestMethod -Uri "$metadataBase/admin/learning/taxonomies" -Headers $headers
Invoke-RestMethod -Uri "$metadataBase/admin/books/BOK001/learning-metadata" -Headers $headers

$metadata = @{
    levelMin = 'A2'; levelMax = 'B1'; goals = @('GENERAL'); skills = @('READING')
    topics = @('SKIMMING_SCANNING'); stage = 'FOUNDATION'; role = 'COURSEBOOK'
    estimatedMinutes = 900; language = 'EN'; prerequisiteBookIds = @(); isRecommendable = $true
} | ConvertTo-Json -Depth 4
Invoke-RestMethod -Method Put -Uri "$metadataBase/admin/books/BOK001/learning-metadata" -Headers $headers -ContentType 'application/json' -Body $metadata
```

Dùng tài khoản hanh_h với cùng mật khẩu demo để kiểm tra admin endpoint trả 403.
Ứng dụng thật vẫn cần schema 030 phù hợp trước khi dùng API trên DB đang cấu hình.
