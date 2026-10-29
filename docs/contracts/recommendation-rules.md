# Quy tắc đề xuất combo học tiếng Anh — `rulesVersion = "1"`

Tài liệu quy định dữ liệu đầu vào, điều kiện chọn sách, cách chấm điểm và tạo combo,
thứ tự học, trạng thái kết quả và các trường hợp cần kiểm chứng.


---

## 1. Phạm vi MVP

| Mục | Giá trị |
|---|---|
| Goal hỗ trợ | `GENERAL`, `IELTS` |
| Goal dự phòng (chưa mở) | `TOEIC` — có trong taxonomy với `isActive = false`, FE không hiển thị |
| Dữ liệu tối thiểu | ≥ 30 sách/edition đủ metadata, trải đều cho `GENERAL` và `IELTS`, đa dạng giá/skill/level; có hồ sơ > 15 ứng viên để kiểm thử nghiệp vụ rủi ro và định lượng thuật toán |
| Số profile/user | 1 |
| Số sách tối đa trong combo | 6 (`MAX_BUNDLE_SIZE`) |
| Giảm giá combo | 0 (giá lấy từ `pricingService`; coupon áp ở checkout) |

Một goal chỉ được bật khi đã có metadata sách, lộ trình mẫu và test cho goal đó.
Quy mô dữ liệu tối thiểu tính trên catalog; mỗi combo vẫn giới hạn sáu sách.

## 2. Taxonomy

Mã viết `UPPER_SNAKE`, dùng nguyên văn ở DB, DTO, FE. Nhãn tiếng Việt chỉ để hiển thị.

### 2.1. Level (CEFR)

| Mã | `rank` | Nhãn |
|---|---:|---|
| `A1` | 1 | Mới bắt đầu |
| `A2` | 2 | Sơ cấp |
| `B1` | 3 | Trung cấp |
| `B2` | 4 | Trung cao cấp |
| `C1` | 5 | Cao cấp |

Khoảng cách level = `|rank(a) − rank(b)|`. Sách có `levelMin ≤ levelMax`. Người học khai **một** level.

### 2.2. Goal, skill, stage, role, language

| Nhóm | Mã |
|---|---|
| Goal | `GENERAL`, `IELTS`, (`TOEIC` inactive) |
| Skill | `GRAMMAR`, `VOCABULARY`, `READING`, `LISTENING`, `WRITING`, `SPEAKING`, `PRONUNCIATION` |
| Stage (theo thứ tự) | `FOUNDATION` (1) → `CORE` (2) → `EXAM_PRACTICE` (3, chỉ goal `IELTS`) |
| Role (thứ tự trong cùng stage) | `COURSEBOOK` (1), `WORKBOOK` (2), `GRADED_READER` (3), `REFERENCE` (4), `PRACTICE_TEST` (5) |
| Language | `EN` (sách tiếng Anh), `EN_VI` (song ngữ/giải thích tiếng Việt) |

### 2.3. Topic

Danh sách mở, mỗi topic thuộc đúng 1 skill. Ví dụ: `BASIC_TENSES` → `GRAMMAR`, `IELTS_WRITING_TASK2` → `WRITING`.
Topic dùng để giải thích và nhận diện trùng nội dung; v1 chỉ phạt trùng role trong heuristic,
chưa có mức phạt topic. Topic không tính vào coverage.

### 2.4. Stage cần thiết theo goal và level

| Goal \ Level | A1 | A2 | B1 | B2 | C1 |
|---|---|---|---|---|---|
| `GENERAL` | FOUNDATION | FOUNDATION | CORE | CORE | CORE |
| `IELTS` | FOUNDATION | FOUNDATION | CORE | EXAM_PRACTICE | EXAM_PRACTICE |

## 3. Đơn vị và dữ liệu đầu vào

| Đại lượng | Tên field | Đơn vị / ràng buộc |
|---|---|---|
| Mục tiêu | `goal` | mã tồn tại trong taxonomy và `isActive = true`; sai mã hoặc inactive (vd `TOEIC`) → **400**, không phải NONE |
| Giá sách | `priceVnd` | số nguyên VND, lấy từ server, FE không gửi giá |
| Ngân sách | `budgetVnd` | số nguyên VND, **chỉ tiền sách, chưa gồm phí giao hàng**; 50.000 – 20.000.000 |
| Thời lượng sách | `estimatedMinutes` | số nguyên phút > 0 (ước tính để học hết sách) |
| Số ngày học | `availableDays` | 1 – 365 |
| Phút mỗi ngày | `dailyMinutes` | 5 – 600 |
| Thời gian khả dụng | — | `availableDays × dailyMinutes` (phút) |
| Kỹ năng yêu cầu | `skills` | 1 – 7 mã skill, không trùng |
| Sách đã học | `completedBookIds` | mảng tối đa 100 ID, không trùng; mỗi ID là chuỗi Book_ID hiện có dạng `^BOK[0-9]{3}$`; thiếu field mặc định `[]` |

ProfileDTO:

```json
{
  "goal": "GENERAL", "level": "A2", "skills": ["GRAMMAR", "READING"], "language": "EN",
  "budgetVnd": 500000, "availableDays": 60, "dailyMinutes": 30, "completedBookIds": []
}
```

Input sai kiểu/khoảng → **400** kèm `details` theo field. Input hợp lệ nhưng không có lời giải → **200** với `status: NONE`.
`completedBookIds` sai kiểu/định dạng, trùng ID hoặc > 100 phần tử → **400**;
không tự trim/đổi hoa thường hoặc bỏ trùng trước validation. ID đúng định dạng
nhưng không tồn tại trong bảng Book được bỏ qua khi xét sách đã học/điểm dừng
tiên quyết; đối chiếu toàn bảng Book, không chỉ tập ứng viên. Một tiên quyết không
tồn tại vẫn là `MISSING_PREREQUISITE`, không được dùng ID tự khai để bỏ qua lỗi.
Đã mua **không** có nghĩa là đã học. Các ID F01–F08 ở §9 chỉ là bí danh fixture,
không phải Book_ID gửi trong ProfileDTO thật.

## 4. Lọc ứng viên

Một sách là **ứng viên** khi đủ tất cả:

1. Đang bán (active), `stock > 0`, có đủ metadata (`levelMin/Max`, ≥ 1 goal, ≥ 1 skill, stage, role, `estimatedMinutes`) và `isRecommendable = true`.
2. Khớp goal: goals của sách chứa goal profile, **hoặc** sách `GENERAL` khi profile là `IELTS`, stage cần (§2.4) là `FOUNDATION` **và stage của sách cũng là `FOUNDATION`**. Không dùng ngoại lệ này cho sách GENERAL CORE/EXAM_PRACTICE hoặc profile cần CORE/EXAM_PRACTICE.
3. Khớp language: `EN_VI` chỉ được chọn khi profile chọn `EN_VI`; profile `EN_VI` nhận cả `EN` và `EN_VI`.
4. Level lệch tối đa 1 bậc (xem L ở §6).
5. Không nằm trong `completedBookIds`.

Không loại sách chỉ vì thiếu tiên quyết. Sách tiên quyết được kéo vào ở §5.
**Ngưỡng 15:** đếm toàn bộ sách qua điều kiện 1–5, trước khi đóng tiên quyết và
kiểm tra khả thi. V1 **không lọc sớm** sách quá budget/thời gian/số cuốn, kể cả khi
riêng sách hoặc closure của nó đã vượt ngưỡng. Chúng vẫn được chấm điểm để hiển thị/debug;
khi xét tổ hợp §7, tập đóng vi phạm `OVER_BUDGET`, `OVER_TIME`, `TOO_MANY_BOOKS`
hoặc ràng buộc khác bị loại theo §5. Không đổi cách đếm giữa hai nhánh thuật toán.

## 5. Ràng buộc cứng (hard constraints)

Một combo **hợp lệ** khi thỏa tất cả. Hệ thống không tự nới các ràng buộc này.

| Mã vi phạm | Điều kiện |
|---|---|
| `OVER_BUDGET` | Σ `priceVnd` (gồm cả sách tiên quyết được kéo vào) ≤ `budgetVnd` |
| `OUT_OF_STOCK` | mỗi sách `stock ≥ 1` |
| `BOOK_INELIGIBLE` | mọi sách đang bán, đủ metadata hợp lệ, `isRecommendable = true`, hợp ngôn ngữ (§4) |
| `DUPLICATE_BOOK` | không lặp `bookId` |
| `MISSING_PREREQUISITE` | mọi tiên quyết của sách trong combo đã nằm trong combo hoặc trong `completedBookIds` |
| `PREREQUISITE_CYCLE` | đồ thị tiên quyết của combo không có chu trình |
| `OVER_TIME` | Σ `estimatedMinutes` ≤ `availableDays × dailyMinutes` |
| `TOO_MANY_BOOKS` | số sách ≤ 6 |

**Đóng tiên quyết:** khi một sách được chọn, mọi tiên quyết chưa học (đệ quy) được thêm vào combo.
Giá và thời lượng của chúng được cộng **trước** khi kiểm tra budget/thời gian.
Giá, phút, số cuốn, coverage và điểm trung bình đều tính trên tập đóng không trùng ID
(ứng viên được chọn + tiên quyết chưa học), theo §6–7; sách đã học không đóng góp lại.
Đóng theo tập hợp ID: tiên quyết dùng chung chỉ tính một lần. Sách đã học là điểm dừng,
không thêm vào combo, không tính tiền/phút và không truy tiếp tiên quyết của nó.
Tiên quyết được phép khác goal/level (vì có thể là sách nền tảng), nhưng vẫn phải
đạt `BOOK_INELIGIBLE`/`OUT_OF_STOCK`; không được dùng ngoại lệ để kéo sách thiếu metadata.
Tiên quyết không tồn tại trả `MISSING_PREREQUISITE`. Lỗi truy vấn/giới hạn đệ quy
phải được báo như lỗi hệ thống, không được xem như đồ thị không có chu trình.

## 6. Chấm điểm từng sách

```text
score = round(100 × (0.35·T + 0.25·L + 0.20·K + 0.10·R + 0.10·B), 1)      ∈ [0, 100]
```

| Ký hiệu | Ý nghĩa | Cách tính (mỗi thành phần ∈ [0, 1]) |
|---|---|---|
| **T** | Khớp mục tiêu (Target) | 1 nếu goals sách chứa goal profile; 0.5 nếu sách `GENERAL`, profile `IELTS`, stage cần FOUNDATION **và stage sách FOUNDATION**; 0 còn lại (chỉ có thể là tiên quyết) |
| **L** | Hợp trình độ (Level) | 1 nếu `rank(levelMin) ≤ rank(level) ≤ rank(levelMax)`; 0.5 nếu cách khoảng level đúng 1 bậc; 0 nếu cách ≥ 2 (chỉ có thể là tiên quyết) |
| **K** | Bao phủ kỹ năng (sKill) | số skill yêu cầu mà sách có ÷ số skill yêu cầu |
| **R** | Đúng giai đoạn (Role/stage) | 1 nếu stage sách = stage cần (§2.4); 0.5 nếu là stage **kế tiếp**; 0 còn lại |
| **B** | Hợp ngân sách (Budget) | `max(0, 1 − priceVnd / budgetVnd)` |

Tie-break ổn định khi sắp xếp: `score` giảm dần → `priceVnd` tăng dần → `bookId` tăng dần (so sánh chuỗi).
Cùng input + cùng dữ liệu → cùng output.

**Lý do (`reasons`)** sinh từ rule, không sinh tự do. Ví dụ: `"Đúng mục tiêu IELTS"`,
`"Phù hợp trình độ B1"`, `"Bổ sung kỹ năng WRITING"`, `"Thuộc giai đoạn CORE"`, `"Cần trước cho <tên sách>"`.

## 7. Chọn combo

Không chọn tham lam theo `score` riêng lẻ. Combo được so sánh theo **mục tiêu thứ tự (lexicographic)**:

1. `coveragePercent` cao hơn (coverage = số skill yêu cầu được ít nhất 1 sách phủ ÷ số skill yêu cầu × 100);
2. ít sách hơn;
3. điểm trung bình (`score`) cao hơn;
4. tổng giá thấp hơn;
5. danh sách `bookId` đã sắp xếp nhỏ hơn (để kết quả xác định).

Tất cả tiêu chí trên tính trên **toàn bộ tập đóng C**, gồm cả tiên quyết kéo theo:
`coveragePercent = 100 × |skills yêu cầu ∩ hợp skills của mọi sách trong C| / |skills yêu cầu|`.
Tiên quyết được tính coverage dù khác goal/level. `meanScore = Σ score(b) / |C|`
với mọi b trong C, chấm từng sách theo §6 (tiên quyết có thể T = 0 hoặc L = 0).
Không làm tròn coverage/mean trước khi so sánh; coverage hiển thị một chữ số thập phân.
Tập rỗng có coverage/mean = 0 và trả NONE; sách đã học không nằm trong C.

Thuật toán:

- **≤ 15 ứng viên:** duyệt hết mọi tập 1–6 sách (≤ 9.948 tập), áp đóng tiên quyết + ràng buộc cứng, loại trùng tập đã đóng, lấy tập tốt nhất.
- **> 15 ứng viên:** tham lam theo lợi ích biên rồi cải thiện cục bộ:
  - với tập hiện tại S và ứng viên b, D = closure(S ∪ {b}) trừ S; bỏ nếu D rỗng hoặc tập đóng vi phạm ràng buộc;
  - lợi ích biên = `(số skill yêu cầu mới phủ bởi D + trung bình score(D)/100 − 0.3 nếu D có role đã có trong S) ÷ (max(1, tổng giá D) / 100.000)`. Mẫu số tối thiểu một VND xử lý sách miễn phí;
  - hòa lợi ích biên: so tập đóng theo mục tiêu thứ tự ở trên;
  - dừng khi coverage = 100% hoặc không còn sách thêm được;
  - thử đổi 1-đổi-1 từng sách với ứng viên ngoài combo, đóng lại tiên quyết và kiểm tra toàn bộ tập; nhận cải thiện tốt nhất theo mục tiêu trên, lặp đến khi không cải thiện. Sách vừa bỏ có thể được kéo lại nếu vẫn là tiên quyết;
- **Giới hạn đã biết:** nhánh > 15 ứng viên không đảm bảo tối ưu; coverage chỉ đếm tag skill, không đo chất lượng nội dung.

**Thứ tự học (`step`):** dùng Kahn với hàng đợi ưu tiên (Min-Heap/Priority Queue).
Trên tập đóng hợp lệ, tạo cạnh **tiên quyết → sách phụ thuộc**; sách đã học không
là node/cạnh trong combo. Đưa mọi sách có in-degree = 0 vào hàng đợi. Mỗi bước lấy
sách nhỏ nhất theo bộ `(stage.rank, role.rank, bookId)` (§2.2, ID so sánh chuỗi tăng dần,
không phụ thuộc locale), gán step từ 1, giảm in-degree các sách phụ thuộc và đưa
ngay sách vừa về 0 vào hàng đợi trước lần lấy tiếp. Không xử lý theo các tầng cố định.
Nếu không xuất đủ |C| sách, báo `PREREQUISITE_CYCLE`; thiếu tiên quyết phải bị chặn
theo §5 trước đó, không được coi là in-degree = 0.

## 8. Trạng thái kết quả

| Status | Khi nào | FE hiển thị |
|---|---|---|
| `COMPLETE` | Hợp lệ (§5) và coverage = 100% | "Đủ kỹ năng yêu cầu theo metadata" — không nói "đảm bảo đạt mục tiêu" |
| `PARTIAL` | Hợp lệ (§5), 0 < coverage < 100% | Liệt kê `missingSkills`, lý do và hướng điều chỉnh; người dùng phải xác nhận |
| `NONE` | Không có tập hợp lệ nào có coverage > 0 | `bundleId = null`, `items = []`, lý do + gợi ý (tăng budget/thời gian, bỏ bớt skill) |
| `INVALID` | Chỉ ở `preview` khi người dùng sửa combo vi phạm §5 | Liệt kê `violations`; `PUT` không lưu combo `INVALID` |

Vi phạm ràng buộc cứng **không bao giờ** là `PARTIAL`.
V1 chỉ dùng coverage kỹ năng để phân biệt COMPLETE/PARTIAL; stage/role là điểm và
thứ tự học, không phải tiêu chí chứng nhận đã hoàn thành toàn bộ template lộ trình.
Session chỉ lưu COMPLETE/PARTIAL/NONE; chỉ tạo Bundle cho COMPLETE/PARTIAL.
INITIAL giữ nguyên snapshot giá/phút/điểm/lý do; CURRENT thay đổi khi cập nhật/reset.
Reset dùng ID bản INITIAL nhưng tính lại giá, kho, metadata và ràng buộc hiện tại.

## 9. Ba ví dụ tính tay

Dữ liệu dưới đây là **fixture giả định cho demo/test**, không phải giá thị trường hay thời lượng đã xác minh.

| ID | Tên (minh họa) | Goal | Level | Stage | Role | Skill | Giá (VND) | Phút | Tiên quyết |
|---|---|---|---|---|---|---|---:|---:|---|
| F01 | Grammar Basics | GENERAL | A1–A2 | FOUNDATION | COURSEBOOK | GRAMMAR | 150.000 | 900 | — |
| F02 | Everyday Vocabulary | GENERAL | A2–B1 | FOUNDATION | WORKBOOK | VOCABULARY, READING | 120.000 | 600 | — |
| F03 | Graded Reader A2 | GENERAL | A2–A2 | FOUNDATION | GRADED_READER | READING | 60.000 | 300 | — |
| F04 | Listening Starter | GENERAL | A2–B1 | CORE | COURSEBOOK | LISTENING | 140.000 | 600 | — |
| F05 | IELTS Foundation | IELTS | B1–B2 | CORE | COURSEBOOK | READING, LISTENING, WRITING, SPEAKING | 250.000 | 1.500 | — |
| F06 | IELTS Writing Practice | IELTS | B1–B2 | EXAM_PRACTICE | WORKBOOK | WRITING | 120.000 | 900 | F05 |
| F07 | IELTS Reading Starter | IELTS | B1–B2 | CORE | WORKBOOK | READING | 60.000 | 300 | — |
| F08 | IELTS Listening Starter | IELTS | B1–B2 | CORE | COURSEBOOK | LISTENING | 140.000 | 600 | — |

Tất cả `EN`, còn hàng.

### VD1 — GENERAL A2, đủ điều kiện → `COMPLETE`

Profile: `GENERAL`, `A2`, skills `[GRAMMAR, READING]`, budget 500.000, 60 ngày × 30 phút = **1.800 phút**. Stage cần: FOUNDATION.

Ứng viên: F01–F04 (F05–F08 là goal IELTS → loại).

| Sách | T | L | K | R | B | Score |
|---|---|---|---|---|---|---:|
| F01 | 1 | 1 | 1/2 | 1 | 1 − 150/500 = 0,70 | 100·(0,35+0,25+0,10+0,10+0,070) = **87,0** |
| F02 | 1 | 1 | 1/2 | 1 | 0,76 | **87,6** |
| F03 | 1 | 1 | 1/2 | 1 | 0,88 | **88,8** |
| F04 | 1 | 1 | 0 | 0,5 (CORE là stage kế tiếp) | 0,72 | 100·(0,35+0,25+0+0,05+0,072) = **72,2** |

4 ứng viên ≤ 15 → duyệt hết. Không sách nào một mình phủ cả GRAMMAR và READING, nên tối thiểu 2 cuốn.
Các cặp phủ 100%: {F01, F02} (TB 87,3; 270.000) và {F01, F03} (TB 87,9; 210.000) → chọn **{F01, F03}**.

Kiểm tra: 210.000 ≤ 500.000; 900 + 300 = 1.200 ≤ 1.800 phút; không tiên quyết. Thứ tự: F01 (COURSEBOOK) → F03 (GRADED_READER).
**Kết quả:** `COMPLETE`, coverage 100%, `remainingBudgetVnd = 290.000`.

### VD2 — IELTS B1, ngân sách thấp → `PARTIAL`

Profile: `IELTS`, `B1`, skills `[READING, LISTENING, WRITING]`, budget **200.000**, 90 × 40 = 3.600 phút. Stage cần: CORE.

| Sách | T | L | K | R | B | Score | Ghi chú |
|---|---|---|---|---|---|---:|---|
| F05 | 1 | 1 | 3/3 | 1 | max(0, 1 − 250/200) = 0 | **90,0** | một mình đã vượt budget |
| F06 | 1 | 1 | 1/3 | 0,5 | 0,40 | **75,7** | kéo theo F05 → 370.000 |
| F07 | 1 | 1 | 1/3 | 1 | 0,70 | **83,7** | |
| F08 | 1 | 1 | 1/3 | 1 | 0,30 | **79,7** | |

F01–F04 bị loại vì GENERAL không hỗ trợ IELTS ở CORE.
F05–F08 đều qua §4 nên được chấm trong bảng để hiển thị/debug, bao gồm F05 với B = 0.
Khi đưa vào tổ hợp §7, F05 và closure F06 bị loại vì vượt budget theo §5.

Tập hợp lệ trong 200.000: không tập nào phủ WRITING (F05 250.000; F06 + F05 370.000).
Coverage tốt nhất là 2/3: {F07, F08} = 200.000 (READING + LISTENING).

Kiểm tra: 200.000 ≤ 200.000; 300 + 600 = 900 ≤ 3.600 phút.
**Kết quả:** `PARTIAL`, coverage 66,7%, `missingSkills = [WRITING]`.
Gợi ý: "Tăng ngân sách lên ít nhất 250.000 để có F05 phủ đủ 3 kỹ năng."

### VD3 — IELTS B1, tiên quyết làm vượt budget và thời gian → `NONE`

Profile: `IELTS`, `B1`, skills `[WRITING]`, budget 150.000, 30 × 30 = **900 phút**, `completedBookIds = []`.

Sách phủ WRITING: F05 (250.000 > budget) và F06 (120.000) nhưng F06 cần F05 → đóng tiên quyết {F05, F06} = 370.000 và 2.400 phút.
Vi phạm `OVER_BUDGET` và `OVER_TIME`. Các sách còn lại không phủ WRITING (coverage 0).

**Kết quả:** `NONE`, `bundleId = null`. Gợi ý:
- tăng budget lên ≥ 250.000 **và** thời gian lên ≥ 1.500 phút (vd 50 ngày × 30 phút) để chọn F05; hoặc
- nếu đã học F05, khai vào `completedBookIds` → F06 hợp lệ (120.000; 900 phút) → `COMPLETE`.

## 10. Cấu hình quy tắc

| Tham số | Giá trị |
|---|---|
| Phiên bản | `rulesVersion = "1"` |
| Goal hỗ trợ | `GENERAL`, `IELTS` |
| Quy mô dữ liệu MVP | ≥ 30 sách/edition đủ metadata, trải đều 2 goal (§1) |
| Thành phần điểm | T/L/K/R/B theo §6 |
| Trọng số T/L/K/R/B | 0,35/0,25/0,20/0,10/0,10 |
| Số sách tối đa | 6, tính cả tiên quyết chưa học |
| Ngưỡng duyệt hết | ≤ 15 ứng viên theo §4 |
| Ngân sách | Chỉ tiền sách, chưa gồm phí giao hàng |

Các làm rõ cách diễn đạt giữ nguyên version 1. Thay đổi hành vi hoặc giá trị cấu hình
của phiên bản đã phát hành phải tăng version và cập nhật fixture/test tương ứng.

## 11. Kiểm chứng fixture

Chạy `node Back-end/tests/recommendation-contract.test.cjs`.
Đây là oracle kiểm tra ví dụ/biên của contract, không phải service đề xuất production.
Bao gồm ba ví dụ trên, GENERAL ở từng stage IELTS, tiên quyết dùng chung/đã học,
khác goal/level, ngôn ngữ, sách miễn phí và kết quả ổn định khi đổi thứ tự đầu vào.

Các case rủi ro cần kiểm chứng:

| Case | Kỳ vọng |
|---|---|
| > 15 ứng viên theo §4 | Đi qua tham lam và cải thiện 1-đổi-1; có fixture cần đổi mới cải thiện, không chỉ test nhánh duyệt hết |
| Chu trình tiên quyết | Phát hiện `PREREQUISITE_CYCLE`, không trả combo hợp lệ |
| Goal `TOEIC` inactive hoặc không tồn tại | **400** theo field goal, không trả 200/NONE |
| GENERAL CORE với profile IELTS A2 | Bị loại ở §4; T = 0; GENERAL FOUNDATION vẫn được xét |
| `completedBookIds` trùng/sai/>100 hoặc ID không tồn tại | Lỗi cấu trúc → 400; ID hợp lệ không tồn tại không làm điểm dừng tiên quyết |
| Coverage/mean và topo | Tính cả tiên quyết chưa học; Kahn chọn lại ưu tiên khi có node mới về 0, không phụ thuộc thứ tự input |

Fixture tổng hợp là dữ liệu giả định, không thay bộ ≥ 30 sách/edition có nguồn.
Đánh giá thuật toán cần ít nhất 20 hồ sơ xác định trước và kiểm thử luồng thực;
ghi coverage, overlap, runtime và giới hạn heuristic, phân biệt fixture với số đo thật.
