# Hợp đồng tích hợp đề xuất v1 — StudyShelf English

Trạng thái: **kế hoạch, chưa triển khai**. Chốt bởi 3 thành viên trước 23/10/2026.
Khôi giữ file này; Bảo gửi thay đổi phần catalog/UI, Phong gửi thay đổi phần phiên FE và học tập.
API dưới đây có phần giữ lại, có phần cần thêm; không mặc định repo hiện đã có.

## 1. Quy ước

- Base URL lấy từ `REACT_APP_API_URL`, hiện là `http://localhost:3001/api`.
- Bearer token cho endpoint có đăng nhập; server lấy userId từ token.
- Dùng đúng Book_ID/User_ID string cũ. Không đổi tên cột vật lý đồng loạt.
- Tiền là số nguyên VND trong DTO; MySQL DECIMAL string được đổi tại adapter BE/FE.
- Thời lượng sách là `estimatedMinutes`; thời gian người dùng `availableDays`,
  `dailyMinutes`; tổng khả dụng là tích của hai giá trị.
- Mã goal/skill/level/topic theo taxonomy PHONG-01/PHONG-04. MVP chỉ mở goal có dữ liệu/template.
- Một HTTP client trên FE do KHOI-02 quản lý. Service riêng không tự giữ token khác.
- Lỗi giữ `error` dạng chuỗi để tương thích UI cũ, bổ sung `code` và `details`.

```json
{
  "code": "OUT_OF_STOCK",
  "error": "Một sách trong lựa chọn vừa hết hàng.",
  "details": [{"bookId": "BOK001", "available": 0}]
}
```

400: input sai; 401: chưa xác thực; 403/404: sai quyền/không tìm thấy; 409: giá,
kho, idempotency hoặc trạng thái đã thay đổi; 422: lựa chọn sửa vi phạm ràng buộc.
Input tạo đề xuất hợp lệ nhưng không có lời giải trả 200 với `status: NONE`.

## 2. Catalog và phiên người dùng

Owner Bảo: endpoint sách và adapter; Khôi: endpoint auth/profile.

| Endpoint | Quyền | Payload/response và lưu ý |
|---|---|---|
| POST `/login`, POST `/register` | Public | Giữ tên field tương thích form đang có; login trả token/isAdmin/name như hiện tại |
| GET `/profile` | Logged-in | Giữ User_ID/Username/isAdmin và thông tin hồ sơ; Phong chuẩn hóa user.id từ User_ID |
| PUT `/profile`, `/profile/phones*` | Logged-in | Khôi chỉ cập nhật người dùng trong token |
| GET `/books` | Public | Giữ mảng legacy; thêm metadata; query `search,goal,skill,level,language,minPrice,maxPrice,sort` |
| GET `/books/:bookId` | Public | Giữ object legacy, thêm metadata; sách ẩn trả 404 công khai |
| POST/PUT `/books`, `/books/:bookId` | Admin | Bảo xử lý field bán sách; gọi stockService Khôi khi thay stock |
| DELETE `/books/:bookId` | Admin | Ưu tiên ẩn nếu đã được đơn tham chiếu, không xóa lịch sử |

Với chỉ vài chục sách, phân trang FE cho MVP. Nếu cần phân trang BE, Bảo đưa ra
contract mới có fixture và cập nhật mọi consumer trong cùng task; không tự đổi
mảng response thành object giữa lúc Khôi/Phong đang tích hợp.

`ProductService` của Bảo ánh xạ response cũ sang BookDTO:

```json
{
  "id": "BOK001",
  "title": "Tên sách minh họa",
  "priceVnd": 180000,
  "stock": 5,
  "coverUrl": "/books/example.webp",
  "authors": ["Tác giả"],
  "learning": {
    "levelMin": "A2",
    "levelMax": "B1",
    "goals": ["GENERAL"],
    "skills": ["GRAMMAR", "READING"],
    "topics": ["BASIC_TENSES"],
    "stage": "FOUNDATION",
    "role": "COURSEBOOK",
    "estimatedMinutes": 600,
    "language": "EN",
    "prerequisiteBookIds": []
  }
}
```

Sách thiếu metadata vẫn có thể bán nếu active, nhưng bị loại khỏi đề xuất hoặc
được gắn cờ thiếu dữ liệu cho admin. Không mặc định mọi sách cũ đều đủ điều kiện.

## 3. Metadata và hồ sơ học tập — owner Phong

| Endpoint mới | Quyền | Chức năng |
|---|---|---|
| GET `/learning/taxonomies` | Public | Goal/skill/level/language/role/stage đang được hỗ trợ |
| GET `/learning/profile` | Logged-in | Một profile của user, không nhận userId từ query |
| PUT `/learning/profile` | Logged-in | Lưu profile, validate input |
| GET `/admin/books/:bookId/learning-metadata` | Admin | Metadata cho form PHONG-07 |
| PUT `/admin/books/:bookId/learning-metadata` | Admin | Chỉ cập nhật metadata, không giá/tồn kho |

ProfileDTO:

```json
{
  "goal": "GENERAL",
  "level": "A2",
  "skills": ["GRAMMAR", "READING"],
  "language": "EN",
  "budgetVnd": 500000,
  "availableDays": 60,
  "dailyMinutes": 30,
  "completedBookIds": []
}
```

Budget là tiền sách, chưa gồm ship; UI khảo sát/kết quả/cart nói rõ. Các con số
trong ví dụ là fixture, không phải dữ liệu học thuật hoặc giá thị trường đã xác minh.
completedBookIds là người dùng tự khai đã học, không coi việc đã mua là đã học xong.

Helper BE PHONG-04 bàn giao cho Bảo:

```text
getMetadataForBooks(bookIds, { connection? }) -> Map<bookId, LearningMetadata>
```

Bảo không sửa implementation helper; Phong không sửa bookControler để thêm field.

## 4. Đề xuất và chỉnh combo — owner Phong

| Endpoint mới | Quyền | Chức năng |
|---|---|---|
| POST `/recommendations` | Logged-in | Nhận ProfileDTO, tạo session và combo gợi ý |
| GET `/bundles/:bundleId` | Owner | Đọc combo đã lưu và bản đầu |
| POST `/bundles/:bundleId/preview` | Owner | `{bookIds}`: tính lại trước khi lưu, không tin giá/score từ FE |
| PUT `/bundles/:bundleId` | Owner | `{bookIds}`: lưu lựa chọn nếu hard constraints hợp lệ |
| GET `/bundles/:bundleId/alternatives?replaceBookId=...` | Owner | Sách thay thế có thông tin đánh giá |
| POST `/bundles/:bundleId/reset` | Owner | Khôi phục lựa chọn ban đầu, kiểm lại giá/tồn kho hiện tại |

Response mẫu (rút gọn):

```json
{
  "sessionId": "uuid-session",
  "bundleId": "uuid-bundle",
  "rulesVersion": "1",
  "status": "COMPLETE",
  "items": [
    {"bookId": "BOK001", "quantity": 1, "priceVnd": 180000,
     "score": 86, "step": 1, "reasons": ["Phù hợp giai đoạn nền tảng"]}
  ],
  "summary": {
    "bookSubtotalVnd": 180000,
    "budgetVnd": 500000,
    "remainingBudgetVnd": 320000,
    "estimatedMinutes": 600,
    "coveragePercent": 100,
    "coveredSkills": ["GRAMMAR", "READING"],
    "missingSkills": [],
    "prerequisitesValid": true
  },
  "warnings": [],
  "violations": []
}
```

Status:

- `COMPLETE`: đạt toàn bộ ràng buộc bắt buộc và kỹ năng yêu cầu trên metadata.
- `PARTIAL`: vẫn không vượt budget/stock/prerequisite/thời lượng, nhưng thiếu một
  phần coverage/lộ trình; mô tả thiếu hụt và yêu cầu người dùng xác nhận lựa chọn.
- `NONE`: không có tập sách có ý nghĩa đáp ứng điều kiện bắt buộc; `bundleId` có
  thể null và items rỗng, có lý do/hướng điều chỉnh.

Coverage là mức bao phủ tag kỹ năng, không phải xác suất đạt IELTS hay tăng trình
độ. Hard constraints không được tự nới. Chu trình, thiếu sách tiên quyết hoặc
vượt budget là vi phạm, không phải một combo PARTIAL hợp lệ để mua theo đề xuất.
Preview có thể trả `status: INVALID` với violations; PUT không lưu INVALID.

Kiểm tra thời gian dùng ước tính từ metadata; nếu không khả thi, trả lý do và
phương án giảm khối lượng. Phong chốt đơn vị/cách tính trong PHONG-01, không chỉ thu form
rồi bỏ qua thời gian. Reset có thể báo thay đổi giá/kho, không khẳng định snapshot
cũ vẫn mua được.

Helper BE PHONG-14 cho KHOI-09:

```text
loadBundleForUser(userId, bundleId, { connection? })
  -> { bundleId, sessionId, profile, bookIds, selectionVersion }
evaluateBundle(profile, bookIds, currentBooks) -> validation/summary
```

Helper trả lựa chọn đã lưu; Khôi vẫn kiểm tra giá/kho hiện tại trong transaction.
Không có vòng phụ thuộc: pricingService KHOI-07 không import cart/checkout/bundle;
Phong có thể import pricingService, Khôi cartBundleService mới import bundleService Phong.

## 5. Giỏ hàng và cầu nối combo — owner Khôi

| Endpoint | Payload | Kết quả |
|---|---|---|
| GET `/cart` | — | CartDTO có items, subtotalVnd và nguồn bundle khi có |
| POST `/cart` | `{bookId,quantity}` | Thêm sách lẻ, server đọc giá/kho |
| PATCH `/cart/:itemId` mới | `{quantity}` | Quantity tuyệt đối, số nguyên dương |
| DELETE `/cart/:itemId` | — | Xóa item thuộc user |
| POST `/cart/bundles` mới | `{bundleId,requestId}` | Thêm tất cả sách một lần/transaction |

CartService của Khôi là interface FE duy nhất:

```text
getCart()
addBook({bookId, quantity})
setQuantity({itemId, quantity})
removeItem(itemId)
addBundle({bundleId, requestId})
```

Bảo gọi addBook ở chi tiết, Phong gọi addBundle ở kết quả. Sau thành công trả CartDTO;
client phát sự kiện `cartUpdated` hiện có để Header Bảo cập nhật, trước khi thay
cơ chế này phải sửa contract chung.

Mỗi combo ban đầu gồm quantity 1 cho mỗi bookId; khi gộp vào giỏ có sẵn, Khôi kiểm
tổng quantity/tồn kho. requestId giữ nguyên khi retry một lần thao tác để tránh
nhân đôi. Giỏ có thêm sách lẻ có thể vượt budget ban đầu của combo; UI phân biệt
tiền combo và tiền cả giỏ, không cam kết cả giỏ luôn trong budget khảo sát.

BundleId/selectionVersion phải gắn với đúng user, không nhận danh sách sách tùy ý
rồi gắn nhãn combo đã kiểm tra. Khi giá thay đổi làm vi phạm budget, trả
PRICE_CHANGED/BUDGET_EXCEEDED để Phong cho xem lại trước khi thêm.

## 6. Quote, đặt hàng và thanh toán — owner Khôi

| Endpoint mới/điều chỉnh | Chức năng |
|---|---|
| GET `/shipping/options` | Tối thiểu STANDARD/EXPRESS với feeVnd, ETA và nhãn demo |
| POST `/checkout/quote` | Từ giỏ server + shippingOptionId/couponCode → quoteId/tổng tiền/hạn dùng |
| POST `/checkout` | Tạo đơn nguyên tử từ quote và requestId; thay chuỗi tạo order/shipping/payment rời của FE |
| POST `/orders/:orderId/payment-simulations` | Demo outcome success/failure/cancel, server kiểm role và amount |
| GET `/orders`, GET `/order/:orderId` | Giữ đường dẫn cũ cho buyer, response có tiền snapshot và các trạng thái |
| POST `/orders/:orderId/cancel` | Buyer hủy khi policy cho phép; hoàn kho đúng một lần |
| PUT `/orders/:orderId` | Admin chuyển trạng thái theo policy, giữ quyền hiện có được kiểm lại |

Các mutation cũ `/order`, `/payment`, `/shipping`, PUT `/order/:id` phải được Khôi
sửa tương đương hoặc ngừng sử dụng an toàn; không để chúng bỏ qua quote/quyền.
Public route mới `/shipping/options` đăng ký trước route động `/shipping/:orderId`.

QuoteDTO:

```json
{
  "quoteId": "uuid-quote",
  "currency": "VND",
  "subtotalVnd": 420000,
  "discountVnd": 20000,
  "shippingFeeVnd": 30000,
  "totalVnd": 430000,
  "expiresAt": "ISO-8601"
}
```

CheckoutRequest:

```json
{
  "quoteId": "uuid-quote",
  "requestId": "uuid-request",
  "address": {"recipient": "Người nhận", "phone": "Số điện thoại", "street": "Địa chỉ", "city": "Thành phố"},
  "shippingOptionId": "STANDARD",
  "paymentMethod": "COD"
}
```

Không nhận amount/payStatus tự do từ FE. Payment method MVP gồm COD/SIMULATED;
outcome chỉ dành cho endpoint demo, không giả lập thành callback thanh toán thật.
Nếu giá/kho khác quote, server trả 409 và thông tin quote mới để user xác nhận.
Khôi không tạo đơn với số tiền khác mà FE chưa được thông báo.

Order trạng thái đề xuất:

```text
pending -> confirmed -> processing -> shipping -> delivered
pending/confirmed -> canceled (buyer theo policy)
processing -> canceled chỉ admin nếu chưa shipping, theo policy đã chốt
```

Order/payment/shipping có trạng thái riêng. KHOI-06 ghi rõ enum thật và migration từ
giá trị cũ. Payment fail không tự xóa đơn hay cộng kho; hủy đơn qua transition có
kiểm soát. Stock trừ một lần qua trigger hoặc service, không cả hai.

`stockService.adjustStock(bookId, delta, { connection, reason })` do Khôi cung cấp
cho admin Bảo. UI điều chỉnh tồn theo chênh lệch/phiên bản được kiểm soát để không
ghi đè lượng đã bị đơn hàng khác giữ/trừ.

## 7. Dữ liệu đo lường và nguồn recommendation

- KHOI-06 chừa `source_bundle_id` nullable trên Cart_Item/Order_Detail; KHOI-09 ghi nguồn,
  KHOI-12 sao chép nguồn từ giỏ server sang snapshot chi tiết đơn.
- Migration 030 tạo bundle/session; migration 040 thêm event và FK phù hợp sau khi bảng đã tồn tại.
  Không tạo FK tới bảng học tập trong migration 020 trước khi migration 030 chạy.
- PHONG-19 ghi survey_completed/recommendation_generated/bundle_accepted, không tin
  event purchase từ trình duyệt làm bằng chứng có đơn đã trả tiền.
- Phong tính đơn có nguồn bundle bằng join Order_Detail → bundle → session; Khôi chốt
  định nghĩa đơn hợp lệ/đã thanh toán. Không cần sửa định nghĩa KPI mỗi người một kiểu.
- Nếu một sách được thêm từ nhiều nguồn, chốt quy tắc nguồn cuối được gắn khi thêm
  và ghi giới hạn last-touch trong báo cáo; không gọi số này là hiệu quả nhân quả.
- Acceptance rate: số session có ít nhất một bundle được thêm giỏ thành công /
  session có kết quả đề xuất. Không đếm refresh/retry nhiều lần.
- AOV và conversion dùng đơn/user/session trong khoảng đo công bố; dữ liệu demo
  không được mô tả thành kết quả kinh doanh thực tế.

## 8. Các điểm chốt trước khi mỗi người code

1. KHOI-02/KHOI-01/PHONG-01 thống nhất enum, adapter legacy, lỗi, mock và cách gọi helpers.
2. BAO-04/KHOI-06/PHONG-03 thống nhất FK/ID và thứ tự migration; Book/User giữ nguyên ID cũ.
3. KHOI-07/PHONG-11 thống nhất budget, tiền VND, giảm giá; Phong không tự tạo hàm giá khác.
4. KHOI-09/PHONG-14/PHONG-18 thống nhất ownership bundle, selectionVersion, idempotency và lỗi.
5. KHOI-11/KHOI-12/KHOI-15 thống nhất quote/tính giá lại; API cũ không được bypass.
6. KHOI-06/KHOI-12/PHONG-19 thống nhất source_bundle_id/KPI trước khi dữ liệu order được tạo.
7. BAO-12/KHOI-18 đăng ký bảng route FE và router BE khi nhận export từ Phong;
   Phong giữ App.js/index.js và state phiên FE, không sửa entrypoint BE của Khôi.

Thay đổi sau khi chốt cần PR contract có ví dụ request/response và liệt kê các
task/consumer cần cập nhật. Không đổi tên field rồi chờ người khác tự phát hiện.
