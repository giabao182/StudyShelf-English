# Service quy tắc v1 — PHONG-09/10/12

Đây là hàm thuần, không query DB, không chọn combo hoặc ghi session/bundle.
Profile sai ném lỗi có `status: 400`, `code`, `details` từ validator dùng chung.
Giữ rulesVersion `1`; không sửa trọng số hay ba ví dụ trong contract.

Catalog đầu vào đã chuẩn hóa theo BookDTO: `id`, `status`, `stock`, `priceVnd`,
`learning`. Giá/kho phải là số nguyên từ server, không nhận dữ liệu FE gửi lên.
Truyền toàn catalog cần để resolve (kể cả sách ẩn/hết hàng/đã học), không chỉ danh
sách ứng viên; nếu đã lọc mất tiên quyết, service sẽ báo thiếu thay vì tự đoán.

| Module / hàm | Đầu ra và quy tắc |
|---|---|
| `profileValidation.validateProfileDTO` | DTO canonical; active goal, số nguyên đúng khoảng, mảng không trùng, ID đúng kiểu; không tự ép kiểu |
| `filterCandidates.filterCandidates(profile,catalog,{taxonomy}?)` | `{candidates,excluded,candidateCount,requiredStage}`; reasons theo ID, thứ tự ID ổn định |
| `scoreBooks.scoreBook(profile,book,{taxonomy}?)` | Bản sao book kèm `components:{T,L,K,R,B}`, `score`, `reasons`; không sửa book gốc |
| `scoreBooks.scoreBooks(profile,books,{taxonomy}?)` | Score giảm, giá tăng, ID tăng; 100×tổng trọng số làm tròn một chữ số thập phân |
| `prerequisites.resolvePrerequisites(profile,selectedIds,catalog,{taxonomy}?)` | Tập đóng, tổng tiền/phút, coverage, score trung bình, orderedBookIds và violations; không gán COMPLETE/PARTIAL/NONE thay PHONG-11 |

## Lọc và chấm điểm

Loại sách hidden, stock 0, giá/metadata không hợp lệ, không recommendable, sai
ngôn ngữ, sai goal, lệch khoảng level quá một bậc hoặc đã học. GENERAL chỉ thay
IELTS nếu cả stage cần lẫn stage sách đều FOUNDATION. `excluded.reasons` dùng
`OUT_OF_STOCK`, `BOOK_INELIGIBLE`, `ALREADY_COMPLETED`, `GOAL_MISMATCH`,
`LEVEL_MISMATCH`; một sách có thể có nhiều lý do.

Giữ sách vượt giá/phút trong candidateCount và chưa loại vì thiếu tiên quyết có
thể đóng được. Ngưỡng 15 cho PHONG-11 dùng chính tập này. Chấm B=0 cho sách vượt
budget, B=1 cho giá 0. Phần T/L của tiên quyết khác goal/level có thể bằng 0.

## Đóng và sắp thứ tự

DFS lặp bằng stack, không cắt ở 15 cạnh. Sách đã học tồn tại trong catalog là
điểm dừng; ID tự khai không tồn tại không che được tiên quyết thiếu. Dùng Set để
cộng tiên quyết chung một lần. Kiểm tra mọi sách kéo theo về metadata, trạng thái,
kho, giá và ngôn ngữ, nhưng không bắt goal/level như ứng viên chính.

Tổng giá, tổng phút, coverage và mean score dùng **mọi sách trong tập đóng**.
Không làm tròn coverage/mean trước khi so sánh. Tập rỗng có coverage/score 0.
Kiểm tra OVER_BUDGET, OVER_TIME, TOO_MANY_BOOKS (6), DUPLICATE_BOOK,
MISSING_PREREQUISITE, PREREQUISITE_CYCLE cùng các lỗi sách không đủ điều kiện.

Kahn dùng priority queue bằng mảng sắp xếp, chọn minimum
`(stage.rank,role.rank,bookId)` ở mỗi lần pop, không theo tầng. Chu trình hoặc
thiếu tiên quyết trả `orderedBookIds: []`; caller phải kiểm tra `valid` và
`violations`, không coi danh sách rỗng là kết quả hợp lệ. Với lỗi khác, thứ tự có
thể dùng để giải thích nhưng tập vẫn invalid.

```js
const filtered = filterCandidates(profile, catalog);
const ranked = scoreBooks(profile, filtered.candidates);
// selectedIds do PHONG-11 chọn sau này, không lấy sáu score cao nhất làm combo.
const closure = resolvePrerequisites(profile, selectedIds, catalog);
```

Test production đối chiếu score/tổng của VD1/VD2/VD3, sách miễn phí, tiên quyết
chung/khác goal-level, completed stop, lỗi thiếu/hết hàng, vòng dài và Kahn tái
xếp sách vừa ready. Test contract cũ có thuật toán minh họa riêng; không lấy kết
quả đó để tuyên bố đã triển khai selector production hoặc API combo.
