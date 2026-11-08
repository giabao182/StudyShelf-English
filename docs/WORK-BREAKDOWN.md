# Breakdown công việc — StudyShelf English, HK261

Thành viên: **Bảo, Khôi, Phong**. Các đường dẫn mới là **đề xuất tạo**, không phải file đã tồn tại.
Mỗi task có **một người thực hiện**; reviewer kiểm tra, không cùng viết trên branch của task.
Giờ là ước lượng công sức tập trung, không phải thời gian chờ hay cam kết tiến độ.

- Bảo: 19 task, 52 giờ (16 task phát triển + 3 task hồ sơ).
- Khôi: 23 task, 64 giờ (20 task phát triển + 3 task hồ sơ).
- Phong: 23 task, 61 giờ (21 task phát triển + 2 task hồ sơ).
- Tổng: 65 task, 177 giờ; dự phòng thêm 20–25% cho review, sửa lỗi và tích hợp.
- P0: nền tảng hoặc điều kiện cần qua trước khi tích hợp/deploy; P1: chức năng/bàn giao bắt buộc. Cả P0/P1 đều nằm trong phạm vi nộp.

Mã BAO-*, KHOI-*, PHONG-* xác định người làm; R01–R08 là task hồ sơ có tên owner riêng.
Đọc [quy tắc phân việc](TEAM-PLAN.md) và [hợp đồng API](API-CONTRACT.md) trước khi bắt đầu.
Trạng thái phần Bảo được cập nhật ngày 28/10/2026 trên branch `feat/bao-storefront-catalog`; xem [bàn giao của Bảo](BAO-IMPLEMENTATION.md). Review/integration/runtime pending chưa tương đương Done. Trạng thái của Khôi/Phong được giữ nguyên, không suy luận từ tài liệu kế hoạch.

## Bảo — Cửa hàng, danh mục và điều hướng

### BAO-01 — Thiết kế luồng và 5 màn hình bắt buộc

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `docs/ui/storefront-design.md`; `docs/ui/mockups/`.
- **Thực hiện:** Vẽ trang chủ, danh sách, chi tiết, giỏ, checkout; thêm sơ đồ sang khảo sát/combo. Khôi góp ý checkout, Phong góp ý combo, Bảo chỉnh bản thiết kế gốc.
- **Hoàn thành khi:** Có bản desktop/mobile cho 5 trang, trạng thái loading/rỗng/lỗi; Khôi/Phong xác nhận đầu vào cần dùng.
- **Đối chiếu:** 3.1; **trạng thái:** Review pending.

### BAO-02 — Bộ giao diện và thương hiệu dùng chung

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `BAO-01`
- **Phạm vi file:** `my-app/src/index.css`; `my-app/src/hooks/components/HeaderComponents/`; `my-app/src/hooks/components/DefaultComponent/`; `my-app/src/hooks/components/NavbarComponent/`; `my-app/src/components/ui/`; `my-app/public/index.html`; `my-app/public/manifest.json`.
- **Thực hiện:** Đổi tên hiển thị StudyShelf, menu và CTA; đặt màu, font, khoảng cách, nút/input chung. Khôi/Phong dùng component hoặc class đã công bố.
- **Hoàn thành khi:** Header/footer và tên tab đúng dự án; keyboard focus rõ; token/component có ví dụ dùng để Khôi/Phong không tự tạo bản khác.
- **Đối chiếu:** 3.1;3.2; **trạng thái:** Review pending.

### BAO-03 — Hồ sơ người dùng và xử lý trang reset chưa an toàn

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `PHONG-02`, `KHOI-04`
- **Phạm vi file:** `my-app/src/pages/ProfilePage/`; `my-app/src/pages/MyPhonePage/`; `my-app/src/pages/ForgotPasswordPage/`; `my-app/src/pages/ResetPasswordPage/`.
- **Thực hiện:** Nối hồ sơ cá nhân với API Khôi; ẩn luồng quên/reset cũ khi BE chưa có xác minh email. Hồ sơ học tập là module Phong, không gộp logic vào ProfilePage.
- **Hoàn thành khi:** Sửa tên/địa chỉ/điện thoại đúng người; link hồ sơ học tập chuyển tới trang Phong; không còn luồng lấy reset token bằng username/email.
- **Đối chiếu:** 4.1; **trạng thái:** Integration pending.

### BAO-04 — Migration cho thông tin bán sách cơ bản

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 24/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/migrations/010_catalog.sql`; `Back-end/src/models/bookModel.js`.
- **Thực hiện:** Bổ sung trạng thái kinh doanh/mô tả nếu thiếu, chỉ mục tìm kiếm cần thiết. Giữ Book_ID và bảng Book hiện có; metadata học tập do PHONG-03 tạo.
- **Hoàn thành khi:** Chạy qua runner Khôi không xóa dữ liệu; sách ẩn không xuất hiện công khai; sách đã có đơn không bị xóa vật lý.
- **Đối chiếu:** 4.1; **trạng thái:** Database verification pending.

### BAO-05 — API danh mục, tìm kiếm và lọc

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `BAO-04`, `PHONG-04`
- **Phạm vi file:** `Back-end/src/controllers/bookControler.js`; `Back-end/src/routes/bookRoutes.js`; `Back-end/src/models/bookModel.js`; `Back-end/src/services/ProductServices.js`.
- **Thực hiện:** Mở rộng GET /books và /books/:id, search/goal/skill/level/language/price/sort; gọi hàm đọc metadata do Phong cung cấp. Giữ response legacy qua adapter đã chốt.
- **Hoàn thành khi:** Tìm tên/tác giả/từ khóa, kết hợp ít nhất 3 bộ lọc; không lộ sách ẩn; trả giá/tồn kho và metadata; lọc sai trả 400.
- **Đối chiếu:** 4.1;idea6.2; **trạng thái:** Integration pending.

### BAO-06 — Adapter dữ liệu sách trên FE

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-02`, `BAO-05`
- **Phạm vi file:** `my-app/src/Services/ProductService.js`.
- **Thực hiện:** Chuẩn hóa Book_ID/Price/Stock_quantity sang BookDTO dùng trên FE; giữ hàm tương thích cho component cũ trong giai đoạn chuyển.
- **Hoàn thành khi:** Home/list/detail dùng cùng một ánh xạ, tiền là số nguyên VND; không để từng trang đoán tên field.
- **Đối chiếu:** 4.1; **trạng thái:** Review pending.

### BAO-07 — Trang danh sách, bộ lọc và phân trang

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `BAO-02`, `BAO-06`
- **Phạm vi file:** `my-app/src/pages/ProductsPage/`; `my-app/src/pages/TypeProductPage/`; `my-app/src/hooks/components/TypeProduct/`.
- **Thực hiện:** Dùng API BAO-05; lưu bộ lọc vào URL; phân trang FE phù hợp bộ dữ liệu demo, không bắt buộc đổi response chỉ để phân trang.
- **Hoàn thành khi:** Back/refresh giữ lọc; có reset lọc, trạng thái không có sách; card liên kết đúng chi tiết.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Review pending.

### BAO-08 — Trang chi tiết sách tiếng Anh

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 31/10/2026.
- **Phụ thuộc:** `BAO-06`, `KHOI-08`
- **Phạm vi file:** `my-app/src/pages/ProductDetailsPage/`; `my-app/src/hooks/components/ProductDetailComponent/`.
- **Thực hiện:** Hiển thị trình độ/kỹ năng/vai trò/thời lượng/ngôn ngữ; gọi CartService do Khôi cung cấp khi thêm một sách; đưa CTA tạo combo tới Phong.
- **Hoàn thành khi:** Giá/tồn kho đúng; hết hàng không thêm; quantity nguyên dương; không tự viết API giỏ khác với Khôi.
- **Đối chiếu:** 3.1;4.1;idea6.2; **trạng thái:** Integration pending.

### BAO-09 — Trang chủ và điều hướng giá trị sản phẩm

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `BAO-02`, `BAO-06`
- **Phạm vi file:** `my-app/src/pages/HomePage/`; `my-app/src/hooks/components/SliderComponent/`; `my-app/src/assets/images/studyshelf/`.
- **Thực hiện:** Đổi nội dung sang sách tiếng Anh, giải thích chọn combo theo mục tiêu/ngân sách; dùng sách thật từ API thay card giả.
- **Hoàn thành khi:** CTA dẫn tới khảo sát; có danh mục và giá sách; không quảng bá AI hay cam kết tăng điểm học tập.
- **Đối chiếu:** 3.1;5; **trạng thái:** Review pending.

### BAO-10 — Quản trị sách cơ bản

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `BAO-04`, `BAO-05`
- **Phạm vi file:** `my-app/src/hooks/components/AdminProduct/`; `Back-end/src/controllers/authorController.js`; `Back-end/src/controllers/categoryController.js`; `Back-end/src/models/authorModel.js`; `Back-end/src/routes/authorRoutes.js`; `Back-end/src/routes/categoryRoutes.js`.
- **Thực hiện:** Tái sử dụng CRUD sách/tác giả/danh mục, giá, trạng thái. Không thêm form metadata học tập vào cùng file: Phong có tab/component riêng. Tồn kho quản trị phải theo giao thức KHOI-06.
- **Hoàn thành khi:** Admin tạo/sửa/ẩn sách; giá sai bị chặn tại BE; user thường nhận 403; ẩn sách không phá đơn cũ.
- **Đối chiếu:** 4.1; **trạng thái:** Integration pending.

### BAO-11 — Tài liệu UI/UX và nguyên tắc thiết kế

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `BAO-07`, `BAO-08`, `KHOI-15`
- **Phạm vi file:** `docs/report/03-ui-ux.md`; `docs/ui/screenshots/`.
- **Thực hiện:** Chụp đủ 5 trang bắt buộc; giải thích layout, điều hướng, màu, typography, usability, accessibility bằng ví dụ thực tế.
- **Hoàn thành khi:** Ảnh khớp bản đang chạy; nêu responsive, label, focus, lỗi form; tài liệu sẵn để ghép vào báo cáo.
- **Đối chiếu:** 3.1;3.2; **trạng thái:** Runtime evidence pending.

### BAO-12 — Tích hợp router và menu admin

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-02`, `PHONG-15`, `PHONG-16`
- **Phạm vi file:** `my-app/src/Routes/index.js`; `my-app/src/pages/AdminPage/AdminPage.jsx`.
- **Thực hiện:** Bảo là người duy nhất đăng ký trang Phong và tab AdminLearningMetadata. Khôi giữ các đường dẫn thương mại cũ; Phong giữ App.js và Redux store. Nhận export/props qua PR, không sửa nội dung trang Khôi/Phong.
- **Hoàn thành khi:** Đi được catalog → khảo sát → combo → cart và vào đúng tab admin; refresh route không mất trang sau deploy.
- **Đối chiếu:** 4.1;5; **trạng thái:** Integration pending.

### BAO-13 — Responsive và accessibility phần cửa hàng

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 07/11/2026.
- **Phụ thuộc:** `BAO-07`, `BAO-08`, `BAO-09`, `BAO-12`
- **Phạm vi file:** `my-app/src/pages/HomePage/`; `my-app/src/pages/ProductsPage/`; `my-app/src/hooks/components/ProductDetailComponent/`; `docs/ui/accessibility-check.md`.
- **Thực hiện:** Kiểm tra các trang Bảo ở 375/768/1440px, bàn phím, label và thông báo lỗi. Bảo cung cấp checklist; Khôi/Phong tự sửa CSS của phần mình.
- **Hoàn thành khi:** Không tràn ngang; lọc dùng được trên mobile; tương phản/focus/label đạt checklist đã chốt.
- **Đối chiếu:** 3.2;5; **trạng thái:** Runtime verification pending.

### BAO-14 — Giữ hoặc ẩn wishlist, lịch sử, đánh giá cũ

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `BAO-06`, `BAO-12`
- **Phạm vi file:** `my-app/src/pages/WishlistPage/`; `my-app/src/pages/HistoryPage/`; `my-app/src/pages/ReviewPage/`; `my-app/src/hooks/components/ReviewSection/`.
- **Thực hiện:** Kiểm tra tương thích DTO; giữ khi chạy đúng, hoặc ẩn entry chưa hoàn thiện. Khôi sửa quyền API nếu phát hiện, Bảo không sửa middleware.
- **Hoàn thành khi:** Không có link chết/console crash do đổi tên field; không tính tính năng ẩn là đã bàn giao.
- **Đối chiếu:** 4.1; **trạng thái:** Runtime verification pending.

### BAO-15 — Trạng thái lỗi và kiểm tra điều hướng xuyên module

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `BAO-12`, `KHOI-15`, `PHONG-18`
- **Phạm vi file:** `docs/qa/navigation.md`; `my-app/src/pages/NotFoundPage/`.
- **Thực hiện:** Kiểm tra 401/403/404, API tắt, giỏ rỗng, hồ sơ chưa đủ; lập ticket đúng owner khi lỗi thuộc Khôi/Phong.
- **Hoàn thành khi:** Không blank screen; có thông báo và đường quay lại; mỗi lỗi có owner, bước tái hiện và ảnh.
- **Đối chiếu:** 4.1; **trạng thái:** Integration verification pending.

### BAO-16 — Kiểm thử hồi quy storefront và bàn giao FE

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `BAO-10`, `BAO-13`, `BAO-14`, `BAO-15`
- **Phạm vi file:** `my-app/src/__tests__/catalog/`; `docs/qa/storefront.md`; `my-app/src/App.test.js`.
- **Thực hiện:** Thay test CRA mẫu; kiểm tra tìm/lọc, chi tiết, auth/refresh và role route bằng test có giá trị; lưu kết quả build.
- **Hoàn thành khi:** Build FE qua; test hành vi quan trọng qua; không chỉ snapshot hoặc kiểm tra chữ cố định; không chạy dịch vụ thay người dùng.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Runtime verification pending.

## Khôi — Hợp đồng API, giao dịch và vận hành

### KHOI-01 — Runner migration và nền kiểm thử backend

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `Back-end/scripts/migrate.js`; `Back-end/migrations/000_migration_history.sql`; `Back-end/package.json`; `Back-end/package-lock.json`.
- **Thực hiện:** Tạo migration theo thứ tự và ghi lịch sử; dựng cách chạy test backend. Mỗi người có file SQL riêng, Khôi giữ runner và danh sách thứ tự.
- **Hoàn thành khi:** Chạy lần hai không áp dụng lại migration; không DROP database; Bảo/Phong biết cách tạo migration và test fixture.
- **Đối chiếu:** 4.2; **trạng thái:** Implementation complete; MySQL migration verification pending.

### KHOI-02 — HTTP client và hợp đồng FE dùng chung

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `my-app/src/Services/httpClient.js`; `docs/API-CONTRACT.md`.
- **Thực hiện:** Tạo một axios client có base URL, token và cách đọc lỗi; chốt DTO với Bảo/Phong. Bảo/Phong tạo service module riêng nhưng không sửa client chung.
- **Hoàn thành khi:** Có mock response mẫu cho catalog/cart/recommendation; lỗi có code và chuỗi error; không buộc chờ BE mới dựng được UI.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

### KHOI-03 — Khóa JWT và xác thực backend

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/src/controllers/authController.js`; `Back-end/src/middleWare/authMiddleware.js`; `Back-end/.env.example`; `Back-end/.env.docker.example`.
- **Thực hiện:** Đọc secret từ môi trường, phân biệt token mục đích; validate login/register; sửa trả connection/rollback nhánh trùng tài khoản.
- **Hoàn thành khi:** Thiếu secret báo cấu hình rõ; sai mật khẩu 401; token hết hạn/tamper bị từ chối; đăng ký trùng không làm kẹt transaction.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; runtime verification pending.

### KHOI-04 — Hồ sơ, quyền người dùng và vô hiệu hóa reset cũ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 26/10/2026.
- **Phụ thuộc:** `KHOI-03`
- **Phạm vi file:** `Back-end/src/controllers/userController.js`; `Back-end/src/routes/userRoutes.js`; `Back-end/src/routes/authRoutes.js`; `my-app/src/hooks/components/AdminUser/`.
- **Thực hiện:** Bảo vệ hồ sơ và admin user; tắt endpoint reset chưa xác minh email, thống nhất với BAO-03. Chưa xây dịch vụ email trong MVP.
- **Hoàn thành khi:** Không sửa/xóa hồ sơ người khác; buyer không tự cấp admin; endpoint quên mật khẩu cũ không phát token truy cập.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; role/browser verification pending.

### KHOI-05 — Chặn đường API cũ bỏ qua kiểm tra quyền

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-03`, `KHOI-04`
- **Phạm vi file:** `Back-end/src/routes/orderRoutes.js`; `Back-end/src/routes/paymentRoutes.js`; `Back-end/src/routes/shippingRoutes.js`; `Back-end/src/routes/reviewRoutes.js`; `Back-end/src/routes/wishlistRoutes.js`; `Back-end/src/controllers/reviewController.js`; `Back-end/src/controllers/wishlistController.js`.
- **Thực hiện:** Lập danh sách mutation route; giới hạn order/payment/shipping theo chủ sở hữu/vai trò; sửa hoặc tắt route legacy có thể bypass checkout mới.
- **Hoàn thành khi:** Thay orderId/userId của người khác nhận 403/404; buyer không tự đánh dấu đã giao/đã trả; quyền phải kiểm ở BE.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

### KHOI-06 — Migration giao dịch, định danh và tồn kho

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 26/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/migrations/020_commerce.sql`; `docs/contracts/order-state.md`; `Back-end/src/services/stockService.js`.
- **Thực hiện:** Thêm snapshot tiền/giao hàng, khóa idempotency và cơ chế lấy đúng order/payment ID; thống nhất trigger trừ kho. Định nghĩa stockService.adjustStock để admin Bảo dùng. Chừa source_bundle_id nullable trên Cart_Item/Order_Detail; C040 thêm liên kết sau khi bảng bundle tồn tại.
- **Hoàn thành khi:** Không dùng SELECT latest để lấy ID; một đơn chỉ trừ kho một lần; cập nhật stock có khóa/kiểm tra, không ghi đè số lượng đang bị checkout trừ.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; MySQL migration verification pending.

### KHOI-07 — Một dịch vụ tính giá dùng chung

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `KHOI-06`
- **Phạm vi file:** `Back-end/src/services/pricingService.js`.
- **Thực hiện:** Tính tiền VND nguyên từ Book hiện tại, coupon hợp lệ và shipping option; công bố hàm cho Phong dùng giá combo. MVP không cộng chồng ưu đãi combo và coupon.
- **Hoàn thành khi:** Cùng input cho cùng kết quả ở preview/checkout; không tin amount do FE gửi; coupon hết hạn/ngưỡng/tổng âm xử lý đúng.
- **Đối chiếu:** 4.1;idea6.7; **trạng thái:** Implementation complete; pricing integration verification pending.

### KHOI-08 — API giỏ hàng và cập nhật số lượng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-06`, `KHOI-07`
- **Phạm vi file:** `Back-end/src/controllers/cartController.js`; `Back-end/src/models/cartModel.js`; `Back-end/src/routes/cartRoutes.js`; `my-app/src/Services/CartService.js`.
- **Thực hiện:** Thêm PATCH quantity tuyệt đối, validate integer>0, tồn kho và quyền; chuẩn hóa CartDTO; xử lý race thêm cùng sách.
- **Hoàn thành khi:** Không nối chuỗi quantity; không thêm vượt kho; không sửa item người khác; giỏ rỗng trả cấu trúc thống nhất.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

### KHOI-09 — API thêm cả combo vào giỏ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 03/11/2026.
- **Phụ thuộc:** `KHOI-08`, `PHONG-14`
- **Phạm vi file:** `Back-end/src/services/cartBundleService.js`; `Back-end/src/controllers/cartController.js`; `my-app/src/Services/CartService.js`.
- **Thực hiện:** Nhận bundleId thuộc user; đọc các bookId đã lưu từ Phong và kiểm lại giá/tồn kho; thêm toàn bộ trong transaction, chống double click qua request key.
- **Hoàn thành khi:** Một sách hết hàng thì toàn combo không được thêm dở; user Bảo không thêm bundle riêng của user Khôi; retry cùng request không nhân đôi.
- **Đối chiếu:** 4.1;idea6.6; **trạng thái:** Implementation complete; bundle checkout integration pending.

### KHOI-10 — Giao diện giỏ hàng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `KHOI-08`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/CartPage/`; `my-app/src/hooks/components/CartComponent/`.
- **Thực hiện:** Giữ trang cũ, thêm tăng/giảm qty đúng API, xóa, subtotal server; dùng theme Bảo; lưu đường tiếp tục checkout.
- **Hoàn thành khi:** Tổng tiền cập nhật sau mỗi thay đổi; hết hàng/giỏ rỗng có xử lý; không tự tính giá là nguồn quyết định thanh toán.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Implementation complete; browser verification pending.

### KHOI-11 — Quote checkout, mã giảm giá, lựa chọn giao hàng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `KHOI-07`, `KHOI-08`
- **Phạm vi file:** `Back-end/src/controllers/checkoutController.js`; `Back-end/src/routes/checkoutRoutes.js`; `Back-end/src/controllers/couponController.js`; `Back-end/src/routes/couponRoutes.js`; `my-app/src/Services/CheckoutService.js`.
- **Thực hiện:** GET shipping options; POST checkout/quote từ giỏ server + shippingOptionId + coupon. Ít nhất 2 lựa chọn demo có phí/ETA và không giả là tích hợp hãng thật.
- **Hoàn thành khi:** Quote trả subtotal/discount/shipping/total; coupon sai bị từ chối; đổi phương thức giao nhận tính lại; ngày demo còn hiệu lực.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; MySQL integration pending.

### KHOI-12 — Tạo checkout nguyên tử và chống đặt trùng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `KHOI-06`, `KHOI-11`
- **Phạm vi file:** `Back-end/src/services/checkoutService.js`; `Back-end/src/controllers/checkoutController.js`; `Back-end/src/controllers/orderController.js`.
- **Thực hiện:** Khóa dòng cần thiết trong transaction, đọc lại giá/kho; tạo order/detail/shipping/payment pending và xóa giỏ cùng transaction; lấy ID đúng request.
- **Hoàn thành khi:** Hai người mua cuốn cuối chỉ một đơn thành công; lỗi giữa chừng rollback; giá cũ không thanh toán im lặng; retry không tạo hai đơn.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; isolated MySQL concurrency, rollback, and idempotency verified.

### KHOI-13 — Thanh toán mô phỏng có trạng thái rõ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 03/11/2026.
- **Phụ thuộc:** `KHOI-12`, `KHOI-05`
- **Phạm vi file:** `Back-end/src/controllers/paymentController.js`; `Back-end/src/routes/paymentRoutes.js`; `Back-end/src/services/paymentService.js`.
- **Thực hiện:** Hỗ trợ COD và simulated success/failure/cancel; tách pay status khỏi order status; server xác nhận số tiền và chủ sở hữu, không dùng payStatus tự do từ FE.
- **Hoàn thành khi:** Demo thành công/thất bại/hủy hiển thị đúng; không đánh dấu trả tiền hai lần; đơn chưa trả không hiện paid; UI ghi rõ mô phỏng.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; runtime integration pending.

### KHOI-14 — Trạng thái đơn, giao hàng và hoàn kho khi hủy

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `KHOI-12`, `KHOI-13`
- **Phạm vi file:** `Back-end/src/controllers/orderController.js`; `Back-end/src/controllers/shippingController.js`; `Back-end/src/routes/orderRoutes.js`; `Back-end/src/routes/shippingRoutes.js`.
- **Thực hiện:** Áp dụng bảng chuyển trạng thái; buyer chỉ hủy khi cho phép; admin xác nhận/xử lý/giao/hoàn tất; hủy hoàn kho một lần; giữ lịch sử thay xóa dây chuyền.
- **Hoàn thành khi:** Không nhảy lùi sai trạng thái; cancel lặp không cộng kho lại; xóa shipping không kéo theo xóa order/payment.
- **Đối chiếu:** 4.1;idea6.8; **trạng thái:** Implementation complete; MySQL cancellation and exactly-once inventory restoration verified.

### KHOI-15 — Giao diện checkout và kết quả thanh toán

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `KHOI-10`, `KHOI-11`, `KHOI-12`, `KHOI-13`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/OrderPage/`; `my-app/src/Services/CheckoutService.js`.
- **Thực hiện:** Form địa chỉ, 2 shipping options, coupon, COD/demo; một hành động tạo checkout, xử lý PRICE_CHANGED/OUT_OF_STOCK và kết quả.
- **Hoàn thành khi:** Không còn chuỗi 3 request rời tạo order/shipping/payment từ FE; thất bại có cách thử lại; bấm đôi không tạo hai đơn.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Implementation complete; browser verification pending.

### KHOI-16 — Giao diện đơn hàng của buyer và admin

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `KHOI-14`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/MyOrderPage/`; `my-app/src/pages/OrderDetailPage/`; `my-app/src/hooks/components/AdminOrder/`; `my-app/src/hooks/components/AdminShipping/`.
- **Thực hiện:** Hiển thị snapshot tiền/trạng thái, thao tác hợp lệ theo role. Khôi chỉ sửa nội dung component, Bảo tích hợp menu AdminPage.
- **Hoàn thành khi:** Buyer thấy đúng đơn; admin cập nhật được quy trình; trạng thái payment/shipping/order không trộn; mobile dùng được.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; browser verification pending.

### KHOI-17 — Kiểm thử hồi quy giao dịch và bảo mật

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `KHOI-09`, `KHOI-15`, `KHOI-16`
- **Phạm vi file:** `Back-end/tests/commerce/`; `Back-end/tests/auth/`; `docs/qa/commerce.md`.
- **Thực hiện:** Test quyền, giá, coupon, stock race, rollback, idempotency và hủy; phối hợp Bảo/Phong chạy chuỗi từ combo tới đơn.
- **Hoàn thành khi:** Có bằng chứng case thất bại đúng; không chỉ test happy path; dữ liệu test riêng; không xóa database demo để chạy test.
- **Đối chiếu:** 4.1; **trạng thái:** Backend regression and isolated MySQL checkout tests passed; combo-to-order browser verification pending.

### KHOI-18 — Cấu hình deploy và healthcheck

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `KHOI-03`, `KHOI-12`
- **Phạm vi file:** `Back-end/src/index.js`; `Back-end/src/config/db.js`; `compose.yaml`; `Dockerfile`; `.github/workflows/`; `package.json`; `package-lock.json`; `Back-end/package.json`; `Back-end/package-lock.json`; `my-app/package.json`; `my-app/package-lock.json`.
- **Thực hiện:** Tách app/listen nếu cần test; health live/ready và CORS theo FE URL; config production/start phù hợp, phương án hosting có dự toán. Không tự publish bằng tài khoản khác.
- **Hoàn thành khi:** Health phân biệt kết nối/schema; refresh FE route có cấu hình hosting; bí mật qua env; chỉ người dùng chủ tài khoản tự chạy/deploy theo hướng dẫn.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Container images built and Compose validated; public hosting awaits user approval.

### KHOI-19 — Triển khai demo và kiểm tra từ máy sạch

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `KHOI-17`, `KHOI-18`, `BAO-16`, `PHONG-20`
- **Phạm vi file:** `docs/deployment/`; `docs/qa/deployed-demo.md`.
- **Thực hiện:** Khôi chịu trách nhiệm một URL demo có FE/BE/MySQL, migration đúng thứ tự; ghi bước tạo/cập nhật/demo user. Kiểm tra clone mới trên môi trường được nhóm cho phép.
- **Hoàn thành khi:** Mở URL từ máy khác, mua được sách đơn và combo; cài bằng README không cần file riêng trên máy cũ; lưu bằng chứng.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Blocked: hosting provider/account and deployment approval required.

### KHOI-20 — Hướng dẫn chạy và đóng gói source/database

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `KHOI-19`
- **Phạm vi file:** `README.md`; `docs/deployment/install.md`; `Back-end/BookHubVN.sql`.
- **Thực hiện:** Cập nhật README, migration/seed và dữ liệu mẫu bàn giao; Khôi là người duy nhất chỉnh script SQL gốc khi cần. Bản cài mới dùng base SQL + migrations + seed; không nhập lặp migration vào snapshot rồi áp lại.
- **Hoàn thành khi:** Clone mới → cấu hình mẫu → DB → FE/BE chạy; không yêu cầu .env thật hoặc node_modules; không dùng DROP để cập nhật dữ liệu cần giữ.
- **Đối chiếu:** 4.2; **trạng thái:** Installation guide implemented; clean-machine deployment verification pending.

## Phong — Phiên FE, dữ liệu học tập, lộ trình và combo

### PHONG-01 — Chốt quy tắc và hợp đồng dữ liệu học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `docs/contracts/recommendation-rules.md`.
- **Thực hiện:** Định nghĩa level/goal/skills/topic, ngân sách tiền sách chưa gồm phí ship, đơn vị thời lượng; chấm T/L/K/R/B cụ thể; chốt phạm vi 2 goal đầu và trạng thái kết quả.
- **Hoàn thành khi:** Bảo/Khôi cùng hiểu input/output; giải thích các trọng số chỉ là baseline; có 3 ví dụ tính tay trước khi viết thuật toán.
- **Đối chiếu:** 5;idea7;idea8; **trạng thái:** Todo.

### PHONG-02 — Đồng bộ phiên đăng nhập trên FE

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `KHOI-02`, `KHOI-03`
- **Phạm vi file:** `my-app/src/App.js`; `my-app/src/index.js`; `my-app/src/context/AuthContext.jsx`; `my-app/src/redux/slide/userSlide.js`; `my-app/src/pages/SignInPage/`; `my-app/src/pages/SignUpPage/`; `my-app/src/redux/store.js`.
- **Thực hiện:** Chọn Redux làm nguồn phiên chính; gỡ hoặc biến AuthContext thành adapter; ánh xạ User_ID sang user.id. Giữ login/register đang có và xử lý hết hạn token.
- **Hoàn thành khi:** Đăng nhập, refresh, logout, token hết hạn đều nhất quán; không có hai cờ admin khác nhau; lỗi đăng ký hiển thị đúng.
- **Đối chiếu:** 4.1; **trạng thái:** Todo.

### PHONG-03 — Migration metadata, hồ sơ, lộ trình và combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 24/10/2026.
- **Phụ thuộc:** `KHOI-01`, `PHONG-01`
- **Phạm vi file:** `Back-end/migrations/030_learning.sql`.
- **Thực hiện:** Thêm bảng metadata/goal/skill/topic, tiên quyết, profile, path/step, session/bundle/items; giữ Book_ID cũ và FK rõ; không đổi giá/kho schema của Bảo/Khôi.
- **Hoàn thành khi:** Migration chạy sau 010/020 không xóa bảng cũ; loại chu trình và metadata thiếu có cơ chế kiểm tra; tiền và thời lượng có đơn vị.
- **Đối chiếu:** idea7;idea11; **trạng thái:** Todo.

### PHONG-04 — Repository metadata và API danh mục học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `PHONG-03`
- **Phạm vi file:** `Back-end/src/models/learningMetadataModel.js`; `Back-end/src/controllers/learningMetadataController.js`; `Back-end/src/routes/learningMetadataRoutes.js`.
- **Thực hiện:** Cung cấp taxonomy và hàm getMetadataForBooks(bookIds) cho Bảo; read/write metadata riêng với quyền admin. Không sửa bookControler.
- **Hoàn thành khi:** Bảo ghép được metadata khi đọc sách; user thường không sửa metadata; field thiếu trả lỗi chi tiết.
- **Đối chiếu:** 4.1;idea6.9; **trạng thái:** Todo.

### PHONG-05 — Bộ sách tiếng Anh mẫu có căn cứ

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `BAO-04`, `PHONG-03`
- **Phạm vi file:** `Back-end/seeds/030_english_books.sql`; `docs/data/english-books.csv`; `docs/data/sources.md`.
- **Thực hiện:** Chuẩn bị tối thiểu 30 đầu sách/edition cho 2 goal ưu tiên; đủ mức giá/kỹ năng/trình độ. Ghi nguồn metadata, giá/thời lượng nào là giả định demo; phối hợp Bảo nhập ảnh/quyền dùng.
- **Hoàn thành khi:** Seed lặp không nhân đôi; mỗi sách dùng để đề xuất đủ tag, vai trò, thời lượng và stock; không bịa dữ liệu nghiên cứu/giá nhập.
- **Đối chiếu:** 4.1;5; **trạng thái:** Todo.

### PHONG-06 — Lộ trình mẫu và dữ liệu tiên quyết

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `PHONG-03`, `PHONG-05`
- **Phạm vi file:** `Back-end/seeds/031_learning_paths.sql`; `docs/data/learning-paths.md`.
- **Thực hiện:** Thiết kế tối thiểu 2 mẫu lộ trình cho 2 goal ưu tiên, mỗi mẫu có giai đoạn và kỹ năng; tiên quyết được kiểm duyệt, không tự tạo nội dung AI.
- **Hoàn thành khi:** Có thứ tự học hợp lý và giải thích; phát hiện vòng/ID không tồn tại; không hứa đảm bảo đầu ra trình độ.
- **Đối chiếu:** idea6.3;idea8.4; **trạng thái:** Todo.

### PHONG-07 — Quản trị metadata học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-04`, `PHONG-06`, `BAO-02`
- **Phạm vi file:** `my-app/src/hooks/components/AdminLearningMetadata/`; `my-app/src/Services/LearningMetadataService.js`.
- **Thực hiện:** Component/tab riêng cho level/goal/skill/topic/stage/role/duration/prerequisite; BAO-10 giữ giá/tồn kho/thông tin bán sách.
- **Hoàn thành khi:** Admin cập nhật metadata rồi đề xuất phản ánh thay đổi; cấm chu trình; export component và props để BAO-12 đăng ký menu.
- **Đối chiếu:** 4.1;idea6.9; **trạng thái:** Todo.

### PHONG-08 — API lưu hồ sơ học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `PHONG-03`, `KHOI-03`
- **Phạm vi file:** `Back-end/src/controllers/learningProfileController.js`; `Back-end/src/routes/learningProfileRoutes.js`; `Back-end/src/models/learningProfileModel.js`.
- **Thực hiện:** Một profile/user trong MVP; lưu goal/level/skills/language/duration/dailyMinutes/budget/completedBookIds; chỉ lấy userId từ token.
- **Hoàn thành khi:** Lưu/đọc đúng user; validate budget/thời lượng; không dùng hồ sơ học tập để sửa User/isAdmin.
- **Đối chiếu:** idea6.1; **trạng thái:** Todo.

### PHONG-09 — Lọc ứng viên và xử lý đầu vào không khả thi

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 29/10/2026.
- **Phụ thuộc:** `PHONG-04`, `PHONG-05`, `PHONG-06`
- **Phạm vi file:** `Back-end/src/services/recommendation/filterCandidates.js`.
- **Thực hiện:** Lọc sách ẩn/hết hàng/ngôn ngữ/goal, xét trình độ theo giai đoạn; xác định thiếu dữ liệu/ngân sách/thời gian. Không loại sớm sách chỉ thiếu tiên quyết có thể học trong combo.
- **Hoàn thành khi:** Mỗi điều kiện có case đúng/sai; input sai là 400; dữ liệu không có lời giải được giải thích, không báo lỗi server chung.
- **Đối chiếu:** 5;idea8.1;idea8.5; **trạng thái:** Todo.

### PHONG-10 — Chấm điểm sách và giải thích

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-01`, `PHONG-09`
- **Phạm vi file:** `Back-end/src/services/recommendation/scoreBooks.js`; `Back-end/src/config/recommendationRules.js`.
- **Thực hiện:** Dùng baseline 0.35T+0.25L+0.20K+0.10R+0.10B, định nghĩa thang 0..100 và tie-break ổn định; lý do tạo từ rule/metadata.
- **Hoàn thành khi:** Cùng input cùng output; có đối chiếu tính tay; không gắn nhãn AI/ML hoặc phần trăm tăng trình độ.
- **Đối chiếu:** 5;idea8.2; **trạng thái:** Todo.

### PHONG-11 — Chọn combo theo ngân sách và độ bổ trợ

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 01/11/2026.
- **Phụ thuộc:** `PHONG-10`, `PHONG-12`, `KHOI-07`
- **Phạm vi file:** `Back-end/src/services/recommendation/selectBundle.js`.
- **Thực hiện:** Chọn tập sách với giá hiện tại, giới hạn số cuốn, coverage và giảm trùng topic/role; tính chi phí phần tiên quyết; xử lý không có combo đủ điều kiện.
- **Hoàn thành khi:** Tổng tiền sách không vượt budget, không lấy trùng sách, không chọn tham lam theo điểm riêng đơn thuần; mô tả giới hạn heuristic.
- **Đối chiếu:** 5;idea6.5;idea8.3; **trạng thái:** Todo.

### PHONG-12 — Đóng tiên quyết và sắp xếp lộ trình

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-06`, `PHONG-09`
- **Phạm vi file:** `Back-end/src/services/recommendation/prerequisites.js`.
- **Thực hiện:** Tính prerequisite closure theo sách đã học và sách chọn, topo sort, phát hiện cycle; cộng giá/thời lượng prerequisite trước khi duyệt ngân sách.
- **Hoàn thành khi:** Không trả combo hợp lệ khi thiếu prerequisite; sách nền xuất hiện trước sách phụ thuộc; cycle bị chặn có lý do.
- **Đối chiếu:** 5;idea8.4; **trạng thái:** Todo.

### PHONG-13 — Đánh giá lại combo và tìm sách thay thế

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-11`
- **Phạm vi file:** `Back-end/src/services/recommendation/evaluateBundle.js`.
- **Thực hiện:** Dùng cùng bộ quy tắc khi xóa/thay sách; gợi ý alternatives còn hàng; tính lại coverage/budget/duration/prerequisite.
- **Hoàn thành khi:** Không âm thầm tự thêm sách ngoài lựa chọn; sửa làm combo thiếu điều kiện phải báo rõ; chỉ lưu khi hard constraints hợp lệ.
- **Đối chiếu:** 5;idea6.6; **trạng thái:** Todo.

### PHONG-14 — API tạo/lưu/đọc combo và session

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-08`, `PHONG-11`, `PHONG-13`
- **Phạm vi file:** `Back-end/src/controllers/recommendationController.js`; `Back-end/src/routes/recommendationRoutes.js`; `Back-end/src/models/bundleModel.js`; `Back-end/src/services/bundleService.js`.
- **Thực hiện:** Lưu input/rules version/initial selection/current selection; API generate/read/preview/update/reset/alternatives; cung cấp loadBundleForUser cho KHOI-09.
- **Hoàn thành khi:** Không truy cập bundle người khác; reset đúng bản đầu; server không tin giá/score từ FE; trạng thái COMPLETE/PARTIAL/NONE rõ.
- **Đối chiếu:** 5;idea6.5;idea6.6; **trạng thái:** Todo.

### PHONG-15 — Giao diện khảo sát nhu cầu và profile

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 31/10/2026.
- **Phụ thuộc:** `PHONG-01`, `BAO-02`, `KHOI-02`, `PHONG-08`
- **Phạm vi file:** `my-app/src/pages/LearningProfilePage/`; `my-app/src/pages/RecommendationPage/`; `my-app/src/Services/LearningProfileService.js`.
- **Thực hiện:** Form mục tiêu/trình độ/kỹ năng/ngân sách/ngôn ngữ/thời gian; lưu profile, gọi tạo đề xuất; làm với fixture khi BE chưa xong.
- **Hoàn thành khi:** Không mất input khi lỗi; validate đơn vị; login quay lại đúng trang; export trang cho BAO-12 nối route.
- **Đối chiếu:** 3.1;5; **trạng thái:** Todo.

### PHONG-16 — Giao diện kết quả combo và lộ trình

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-15`, `PHONG-14`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`; `my-app/src/Services/RecommendationService.js`.
- **Thực hiện:** Hiển thị sách/lý do/coverage/thứ tự/thời lượng/giá và ngân sách; render đầy đủ COMPLETE/PARTIAL/NONE.
- **Hoàn thành khi:** Không gọi PARTIAL là đạt đủ mục tiêu; phí ship chưa tính được ghi rõ; có hướng giảm yêu cầu/thay đổi budget.
- **Đối chiếu:** 5;idea6.5; **trạng thái:** Todo.

### PHONG-17 — Tương tác thay/xóa/khôi phục combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `PHONG-13`, `PHONG-16`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`; `my-app/src/Services/RecommendationService.js`.
- **Thực hiện:** Gọi preview/alternatives/update/reset của Phong; chặn hiển thị phản hồi cũ khi người dùng đổi liên tiếp; không tự tính lại bằng quy tắc khác ở FE.
- **Hoàn thành khi:** Mọi thao tác cập nhật tổng/coverage/lộ trình; bỏ tiên quyết bị phát hiện; khôi phục giống bản đầu.
- **Đối chiếu:** 5;idea6.6; **trạng thái:** Todo.

### PHONG-18 — Nút thêm combo vào giỏ và xác nhận kết quả

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `PHONG-17`, `KHOI-09`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`.
- **Thực hiện:** Chỉ gọi CartService KHOI-09; xử lý hết kho/đổi giá; đưa sang cart sau thành công, cập nhật cart counter theo cơ chế Bảo công bố.
- **Hoàn thành khi:** Một lần thao tác tạo đúng các dòng giỏ; bấm đôi không nhân đôi; lỗi giữa chừng không báo thành công.
- **Đối chiếu:** 4.1;5; **trạng thái:** Todo.

### PHONG-19 — Ghi sự kiện đo tính năng đề xuất

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `PHONG-14`, `PHONG-16`, `KHOI-12`
- **Phạm vi file:** `Back-end/src/controllers/analyticsController.js`; `Back-end/src/routes/analyticsRoutes.js`; `Back-end/migrations/040_recommendation_events.sql`; `my-app/src/Services/AnalyticsService.js`.
- **Thực hiện:** Ghi survey_completed/recommendation_generated/bundle_accepted; KHOI-06/KHOI-12 lưu source_bundle_id trong Cart_Item/Order_Detail, Phong nối bundle/session để đo kết quả. Không tin purchase event từ FE.
- **Hoàn thành khi:** Sự kiện có request/session ID chống đếm lại khi refresh; KPI đơn lấy từ dữ liệu server và định nghĩa last-touch rõ; nêu giới hạn dữ liệu demo.
- **Đối chiếu:** 2.4;5;idea15; **trạng thái:** Todo.

### PHONG-20 — Kiểm thử thuật toán và luồng combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `PHONG-11`, `PHONG-12`, `PHONG-13`, `PHONG-18`, `PHONG-19`
- **Phạm vi file:** `Back-end/tests/recommendation/`; `my-app/src/__tests__/recommendation/`; `docs/qa/recommendation.md`.
- **Thực hiện:** Ít nhất 20 hồ sơ xác định trước, bao gồm budget thấp/đúng biên/hết hàng/thiếu skill/cycle/time; dùng liệt kê tổ hợp nhỏ làm baseline nếu đủ thời gian.
- **Hoàn thành khi:** Hard constraints đạt cho mọi kết quả hợp lệ; ghi coverage, overlap, runtime; test không chỉ chép lại công thức từ code.
- **Đối chiếu:** 5;idea15; **trạng thái:** Todo.

### PHONG-21 — Báo cáo kết quả và giới hạn tính năng nâng cao

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `PHONG-20`
- **Phạm vi file:** `docs/report/05-advanced-features.md`; `docs/metrics/recommendation-results.csv`.
- **Thực hiện:** Giải thích tại sao combo giúp chọn/mua sách, kết quả test và người dùng thử; phân biệt số đo thật, fixture và dự báo.
- **Hoàn thành khi:** Có bằng chứng tái lập, không khẳng định tối ưu toàn cục hoặc hiệu quả học tập chưa đo; giải thích không dùng AI/ML.
- **Đối chiếu:** 5; **trạng thái:** Todo.

## Báo cáo, slide, video và hồ sơ nộp

### R01 — Nghiên cứu đối thủ và kế hoạch marketing

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `PHONG-01`
- **Phạm vi file:** `docs/report/01-market-research.md`; `docs/report/02-marketing.md`; `docs/research/`.
- **Thực hiện:** Thu thập nguồn đối thủ, khảo sát thật nếu thực hiện; định vị, kênh, acquisition/retention, funnel. Kết quả khách hàng dùng chung cho Phong viết BMC.
- **Hoàn thành khi:** Có nguồn và ngày truy cập; không gọi phỏng đoán là khảo sát; liên hệ CTA/ưu đãi với nhóm khách hàng đã chốt.
- **Đối chiếu:** 1.1;2.3; **trạng thái:** Draft review pending.

### R02 — Doanh thu, định giá, chi phí và BEP

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 5 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `PHONG-01`, `R01`, `KHOI-07`
- **Phạm vi file:** `docs/report/02-finance.md`; `docs/finance/financial-model.csv`.
- **Thực hiện:** Bán lẻ/combo, giá vốn/biến phí/định phí, giả định người mua/revenue/profit; 3 kịch bản và BEP tính theo cùng đơn vị; có tham khảo chi phí.
- **Hoàn thành khi:** Không dùng doanh thu làm lợi nhuận; ưu đãi trong báo cáo khớp code; dự báo tách số thực tế; có cách đo conversion/AOV/retention.
- **Đối chiếu:** 2.1;2.2;2.4; **trạng thái:** Todo.

### R03 — Giới thiệu, SWOT, BMC và khả thi

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `PHONG-01`, `R01`, `R02`
- **Phạm vi file:** `docs/report/01-project-and-bmc.md`.
- **Thực hiện:** Mô hình B2C, vấn đề, đối tượng, khác biệt, SWOT, 9 ô BMC; khả thi kỹ thuật và tài chính dùng số Khôi; ghi nguồn quy định cần áp dụng.
- **Hoàn thành khi:** Đủ từng ý Part 1; điểm mới không khẳng định độc quyền; hai ghi chú từ khóa của PDF được nhóm xác minh cách áp dụng.
- **Đối chiếu:** 1.1;1.2; **trạng thái:** Todo.

### R04 — Mô tả triển khai và các cân nhắc bảo mật

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `KHOI-19`, `KHOI-20`
- **Phạm vi file:** `docs/report/04-implementation.md`.
- **Thực hiện:** Phân biệt framework cung cấp gì và nhóm tự làm gì, hosting, payment demo, delivery, source/database/install; mô tả biện pháp đã thực hiện.
- **Hoàn thành khi:** Tài liệu khớp URL/code; không ghi chức năng chưa có là đã hoàn thành; chi phí dùng chung R02.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Todo.

### R05 — Ghép báo cáo PDF và slide

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 12/11/2026.
- **Phụ thuộc:** `BAO-11`, `R01`, `R02`, `R03`, `R04`, `PHONG-21`
- **Phạm vi file:** `docs/submission/report/`; `docs/submission/slides/`.
- **Thực hiện:** Bảo giữ một bản ghép, mỗi người viết chương riêng; kiểm tra rubric, thuật ngữ, sơ đồ, trích dẫn, bảng số và xuất PDF/slide.
- **Hoàn thành khi:** Đủ 5 phần và điểm; không còn nhận diện môn Database HK251; cả nhóm kiểm tra PDF/slide xuất cuối.
- **Đối chiếu:** Submission; **trạng thái:** Waiting chapter inputs.

### R06 — Kịch bản và lời thoại video giới thiệu

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `R01`, `PHONG-16`
- **Phạm vi file:** `docs/submission/video-script.md`.
- **Thực hiện:** Viết video giới thiệu sản phẩm/dịch vụ: vấn đề → khách hàng → giải pháp → lợi ích → CTA. Phân đoạn lời thoại Bảo/Khôi/Phong, không biến thành hướng dẫn click.
- **Hoàn thành khi:** Kịch bản mô tả giá trị sản phẩm; đúng yêu cầu video giới thiệu của đề; không hứa tính năng chưa triển khai.
- **Đối chiếu:** Submission; **trạng thái:** Todo.

### R07 — Dựng video và nộp bộ hồ sơ

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 13/11/2026.
- **Phụ thuộc:** `R05`, `R06`, `KHOI-19`
- **Phạm vi file:** `docs/submission/checklist.md`; `docs/submission/video/`.
- **Thực hiện:** Bảo ghép đoạn quay của từng người, kiểm tra âm thanh/link/quyền truy cập; tập hợp report PDF/source/database/slide/video.
- **Hoàn thành khi:** Mở được trên thiết bị khác, URL demo và repo đúng; checklist có người kiểm tra; chốt trước hạn 14/11 23:59.
- **Đối chiếu:** Submission; **trạng thái:** Waiting footage and deployment.

### R08 — Đối soát tài chính và gói source trước nộp

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 1 giờ; **mốc dự kiến:** 13/11/2026.
- **Phụ thuộc:** `R02`, `R04`, `R05`
- **Phạm vi file:** `docs/submission/release-verification.md`.
- **Thực hiện:** Khôi soát số tài chính/chi phí, source tag/migration/install so với bản nộp; Bảo giữ quyền ghép cuối. Phong soát phần thuật toán qua review.
- **Hoàn thành khi:** Không lệch version giữa demo/source/report; không đưa .env thật hoặc dependency cài sẵn vào gói source.
- **Đối chiếu:** Submission; **trạng thái:** Todo.
