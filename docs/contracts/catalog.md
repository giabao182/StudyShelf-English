# Catalog implementation — branch của Bảo

## Cài đặt

Người dùng tự chạy `npm.cmd --prefix Back-end run migrate` sau khi MySQL sẵn sàng.
Migration 010 chỉ thêm Description/Status/Updated_at và index; không xóa database,
volume hoặc đơn hàng. Không chỉnh BookHubVN.sql để áp lại trên dữ liệu đang dùng.

## Endpoint

| Endpoint | Quyền | Kết quả |
|---|---|---|
| GET /books | Public | Mảng legacy, giá/kho số, Authors/Author_IDs/Categories/Category_IDs và learning |
| GET /books/:id | Public | Chỉ sách active; sách ẩn/không có trả 404 |
| GET /books/capabilities | Public | learningMetadata, stockAdjustment |
| GET /books/admin, /books/admin/:id | Admin | Gồm sách đã ẩn, dùng để sửa/hiện lại |
| GET /books/admin/options | Admin | Authors/publishers/collections/categories cho form |
| POST /books | Admin | Tạo sách, ISBN duy nhất, authors bắt buộc, stock ban đầu >= 0 |
| PUT /books/:id | Admin | Giá/mô tả/thông tin bán; không nhận stock_quantity |
| DELETE /books/:id | Admin | Chuyển Status=hidden, giữ mọi dữ liệu liên quan |
| PATCH /books/:id/stock | Admin | delta/reason; chỉ hoạt động khi Khôi có stockService |
| POST/PUT/DELETE /authors, /authors/:id | Admin | Quản lý tác giả; FK đang được dùng thì trả 409 |
| POST/PUT/DELETE /category, /category/:id | Admin | Giữ các route cũ, validate level 1..4; FK bảo vệ dữ liệu |

Query: search (tên/ISBN/tác giả/danh mục), minPrice/maxPrice VND nguyên, inStock=true,
category (ID), sort=newest/price_asc/price_desc/title. goal/skill/level/language
được dùng khi cả helper metadata và taxonomy hiện diện. Input sai trả 400; chưa migration trả
503 CATALOG_MIGRATION_REQUIRED; thiếu helper học tập trả 503 LEARNING_METADATA_UNAVAILABLE.

Sau khi tích hợp PHONG-04: mã ngôn ngữ là EN/EN_VI, level A1–C1. FE lấy options
từ GET /learning/taxonomies và chỉ mở goal public đang active/ready. Capability
learningMetadata chỉ cho biết cả hai helper có mặt, không thay điều kiện sẵn sàng của
một goal. Catalog kiểm tra bộ lọc được yêu cầu với taxonomy public; goal chưa
sẵn sàng trả 400 thay vì âm thầm coi là danh mục rỗng. Tìm tên/giá không cần goal ready.
Catalog không giữ enum học tập riêng: membership và rank trình độ đều lấy từ
getTaxonomies của Phong. Thiếu rank hợp lệ trả 503, không tự đoán thứ tự CEFR.

Public không thể xin sách ẩn bằng includeHidden hoặc bằng cách có token admin;
admin phải đi endpoint riêng có middleware.

## Điểm ghép của Phong

`Back-end/src/models/learningMetadataModel.js` export
`getMetadataForBooks(bookIds, {connection})`, trả Map hoặc object keyed Book_ID,
giá trị theo LearningMetadata trong API contract. Catalog gọi helper không truyền
pool vào option connection, để model mở read transaction của nó và giữ 5 SELECT
cùng snapshot. Nếu sau này caller truyền connection thì đó phải là connection/
transaction thật do caller quản lý. Controller phát hiện helper lúc khởi động;
không tự tạo schema hoặc dữ liệu thay Phong. getTaxonomies cũng được ghép từ
model Phong để validate bộ lọc public.

Router FE tự lấy default export từ file LearningProfilePage, RecommendationPage,
BundlePage trong thư mục pages tương ứng; admin lấy AdminLearningMetadata.jsx.
Khi các file chưa có, hiển thị thông báo chưa khả dụng và link tiếp tục xem sách.
Đăng nhập/Redux/App.js giữ nguyên của Phong; trạng thái quay lại sau login cần
Phong hỗ trợ `location.state.from`.

## Điểm ghép của Khôi

`Back-end/src/services/stockService.js` export
`adjustStock(bookId, delta, {connection, reason})`; phải dùng transaction được truyền.
Không có helper thì nút stock khóa và API báo chưa khả dụng; form sửa mô tả không
gửi stock tuyệt đối. Code này không tự trừ/hoàn kho của đơn hàng.

FE bridge `storefrontBridge.js` dùng CartService.addBook nếu module đã merge;
trước đó forward endpoint /cart đang có. Không viết lại logic giỏ/checkout.
Client dùng public import Axios cho browser; Jest resolve CJS trong cấu hình test.
Middleware auth và migration runner vẫn do Khôi quản lý.

## Giới hạn hiện tại

Reset UI cũ bị vô hiệu hóa nhưng backend reset endpoint vẫn thuộc task KHOI-04.
Ẩn sách trong catalog không tự giải quyết kiểm tra status của checkout cũ: Khôi
cần đọc lại giá/kho/status khi đặt đơn. Chưa áp migration hoặc chạy tích hợp với
database thật trong phiên này.
