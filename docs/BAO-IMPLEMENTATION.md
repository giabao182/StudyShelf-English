# Bàn giao phần Bảo — StudyShelf English, HK261

**Cập nhật 29/10/2026:** nhánh `fix/bao-pr3-review` tích hợp main sau PR #1 và
sửa cả ba nhận xét review của Phong. Kết quả mới: backend 46 pass/2 DB
integration skip, FE 50 pass. Bổ sung kiểm tra packaging Axios trong build. Xem
[bản ghi sửa lỗi PR #3](qa/pr3-fixes.md). Các số liệu ngày 28/10 bên dưới là bản bàn giao đầu tiên.

Branch: **`feat/bao-storefront-catalog`**, tạo từ local main `e141e94`.
Ngày: 28/10/2026. Chưa merge vào main; không khởi động FE, BE hoặc Docker,
không áp migration vào database của người dùng.

Đây là file đầu tiên nên gửi cho Khôi và Phong khi review nhánh này.
[Sổ tay nhóm](TEAM-HANDBOOK.md) vẫn giữ phân công và hợp đồng API gốc;
[contract catalog đã triển khai](contracts/catalog.md) ghi chính xác endpoint/điểm ghép.

## Phần đã viết

Storefront dùng chung theme xanh/giấy, header tìm kiếm, footer, card sách, trạng thái
loading/rỗng/lỗi. Home/list/detail dùng một BookDTO; bộ lọc giữ trên URL, phân trang,
giá VND, ảnh bìa dự phòng và điều kiện mua theo tồn kho. Không thêm package.

Catalog backend có tìm tên/ISBN/tác giả/danh mục, lọc giá/kho, sắp xếp, sách ẩn trả
404 ở public. Admin tạo/sửa/ẩn/hiện, quản lý tác giả và danh mục. Tạo sách/quan hệ
cùng transaction, ISBN duy nhất; không xóa sách vật lý hoặc ghi đè tồn kho lúc sửa.

Hồ sơ cá nhân/điện thoại dùng API hiện có. UI reset cũ được thay bằng thông báo.
Wishlist, lịch sử, đánh giá dùng dữ liệu API; link sách ẩn không dẫn vào chi tiết
không tồn tại. Router có điểm ghép các trang của Phong và tab metadata.

## Đối chiếu đủ 19 task của Bảo

| Task | Đầu ra hiện có | Điều kiện còn lại để đóng task |
|---|---|---|
| BAO-01 | [Thiết kế luồng](ui/storefront-design.md), 10 SVG desktop/mobile cho 5 màn hình | Khôi/Phong review giỏ, checkout, combo |
| BAO-02 | index.css, Storefront.jsx, header/layout/footer, nhận diện public | Review dùng chung với hai module còn lại |
| BAO-03 | ProfilePage, MyPhonePage; forgot/reset không phát token | PHONG-02 chuẩn hóa phiên; KHOI-04 bảo vệ API/tắt reset backend; thử runtime |
| BAO-04 | 010_catalog.sql thêm Description/Status/Updated_at/index | Người dùng chạy runner trên DB và xác nhận dữ liệu cũ giữ nguyên |
| BAO-05 | Catalog service/controllers/routes, validation, filters, metadata adapter | PHONG-04 cung cấp helper thật, test với schema/seed học tập |
| BAO-06 | ProductService.js chuẩn hóa BookDTO và giữ legacy export | Review adapter với dữ liệu seed hoàn chỉnh |
| BAO-07 | ProductsPage/TypeProductPage, URL/filter/sort/pagination/error | Review UX; filters học tập cần PHONG-04 |
| BAO-08 | Detail, quantity/kho, ảnh/thông tin, đánh giá, cart bridge | KHOI-08 CartService và metadata thật; chạy luồng mua |
| BAO-09 | Home có sách thật từ API, CTA và lợi ích | Review nội dung và hình ảnh với seed tiếng Anh |
| BAO-10 | AdminProduct/ReferenceManager, catalog/reference APIs, soft hide | Khôi stockService; Phong tab metadata; test phân quyền/runtime |
| BAO-11 | [Chương UI/UX](report/03-ui-ux.md), danh sách ảnh cần chụp | Ảnh runtime 5 trang; cart/checkout phụ thuộc Khôi |
| BAO-12 | Router/menu, trang chờ rõ ràng khi module chưa có | Phong merge các default export; chạy catalog → khảo sát → combo → cart |
| BAO-13 | CSS responsive, label/focus, [checklist](ui/accessibility-check.md), contrast CSV | Duyệt browser 375/768/1440 và bàn phím/screen reader |
| BAO-14 | Wishlist/history/reviews dùng shared client và DTO | Chạy DB thật; Khôi review quyền API legacy |
| BAO-15 | 404/error/retry; [ma trận điều hướng](qa/navigation.md) và owner | Tích hợp 401/403, token hết hạn, giỏ, checkout, profile học tập |
| BAO-16 | Test FE/BE và build, [hướng dẫn kiểm thử](qa/storefront.md) | Auth/refresh/role thuộc PHONG-02/KHOI-03; kiểm thử tích hợp sau merge |
| R01 | [Nguồn đối thủ](report/01-market-research.md), [marketing](report/02-marketing.md), questionnaire | Review định vị với PHONG-01; không có kết quả khảo sát giả |
| R05 | [Bản ghép báo cáo](submission/report/assembly.md), [khung slide](submission/slides/outline.md) | Nhận R02/R03/R04/PHONG-21 và ảnh, ghép/xuất PDF/slide, nhóm review |
| R07 | [Checklist nộp](submission/checklist.md), [ghi chú dựng video](submission/video/assembly-notes.md) | Nhận kịch bản R06, footage và URL deploy KHOI-19; dựng/xem/nộp bản cuối |

Trạng thái chi tiết được đồng bộ ở TASKS.csv, WORK-BREAKDOWN.md và TEAM-HANDBOOK.md.
Không có task nào được đánh dấu Done khi chưa đủ review/bằng chứng tích hợp.

## Khôi/Phong cần nối gì

- Phong: `learningMetadataModel.getMetadataForBooks(bookIds, {connection})`, trả
  Map/object theo LearningMetadata đã chốt. Thiếu helper: catalog cơ bản vẫn dùng
  được sau migration; bộ lọc học tập khóa, API yêu cầu lọc học tập báo 503.
- Phong: default export LearningProfilePage, RecommendationPage, BundlePage và
  AdminLearningMetadata được đăng ký tự động khi merge; lúc chưa có sẽ hiện trang
  thông báo có đường quay về catalog. Các trang vẫn chịu auth/state do Phong quản lý.
- Khôi: `stockService.adjustStock(bookId, delta, {connection, reason})`; phải dùng
  transaction truyền vào. Chưa có helper thì thao tác kho bị khóa, không ghi đè số kho.
- Khôi: CartService.addBook theo contract; bridge hiện gọi `/cart` đang có. Checkout
  cần đọc lại Status/giá/kho phía server, không tin dữ liệu từ UI.
- Khôi/Phong: bảo vệ auth/backend reset, user ID và role từ server. UI của Bảo
  không thay thế những kiểm tra quyền này. Backend hiện chưa xóa địa chỉ khi gửi
  chuỗi rỗng; đây là đầu vào cho KHOI-04.

Khôi giữ middleware, HTTP client, runner, giỏ/checkout/order và deploy.
Phong giữ App.js, Redux/AuthContext, login/register, metadata và recommendation.
Nhánh này không chỉnh các file thực thi thuộc những phần đó.

## Kiểm tra đã thực hiện

- Backend: `npm.cmd --prefix Back-end test` — 21 test qua, gồm 14 test catalog và 7 test nền của Khôi.
- FE: `CI=true`, `npm.cmd --prefix my-app test -- --watchAll=false --runInBand` — 18 test qua, 5 suite.
- Production build: `CI=false`, `npm.cmd --prefix my-app run build` — qua; còn
  cảnh báo hook tại các file cũ App.js/AdminOrder/AdminShipping/AdminUser/MyOrderPage/
  OrderDetailPage/OrderPage. Không tắt lint hoặc sửa các module của người khác.
- 10 SVG wireframe parse XML được; 8 cặp màu chữ/token đạt ngưỡng 4.5 trong phép tính
  tương phản. Đây không phải chứng nhận WCAG hay xác nhận layout bằng browser.

Các test dùng fixture/mock, không chạy FE/BE/MySQL. Chưa có kiểm tra migration
trên MySQL thật, ảnh runtime, dữ liệu học tập thật, checkout hay footage video.

## Người dùng tự chạy để xem

Sau khi MySQL của dự án đã sẵn sàng, từ thư mục repo:

```powershell
git switch feat/bao-storefront-catalog
npm.cmd --prefix Back-end run migrate
```

Migration runner áp các migration chưa có theo thứ tự và lưu checksum; **không
chỉ riêng 010 nếu nhóm đã bổ sung các file khác**. Review danh sách trước khi chạy.
Không cần xóa volume hay import lại database. Sau đó tự mở hai terminal để chạy
BE/FE theo README. Chỉ có source đổi, dependencies/lockfile được giữ nguyên.

Hướng dẫn chi tiết và các bước kiểm tra nằm trong [QA storefront](qa/storefront.md).
