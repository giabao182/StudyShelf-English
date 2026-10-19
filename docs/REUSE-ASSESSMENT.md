# Đánh giá nền tảng mã nguồn cho StudyShelf English

Ngày: 20/10/2026. Mốc code: `00b0e0e`.

Dự án hiện tại thuộc môn **Electronic Commerce (CO3027), học kỳ 261**.
Mã nguồn được kế thừa từ repo `DTB_251` của môn Cơ sở dữ liệu học kỳ 251.

## Kết luận

Giữ React + Express + MySQL và mở rộng ứng dụng hiện tại. Repo có code cho phần
lớn luồng thương mại điện tử cần cho bài tập. Chưa có cơ sở để chuyển toàn bộ sang
Next.js, NestJS, PostgreSQL hoặc Prisma như các lựa chọn trong bản ý tưởng.

Đây là đánh giá qua mã nguồn và kiểm tra tĩnh, chưa phải xác nhận các tính năng
đã chạy đúng. Lần đánh giá này chỉ bổ sung tài liệu và cấu hình mẫu.

## Những phần nên giữ

| Thành phần | Cơ sở trong code | Hướng xử lý |
|---|---|---|
| Danh mục, tìm kiếm, chi tiết sách | `bookRoutes`, `bookControler`, `sp_GetBookDetail`, trang Products/ProductDetails | Giữ API và màn hình; bổ sung bộ lọc/metadata sách tiếng Anh. |
| Tài khoản và hồ sơ | `authController`, `authMiddleware`, `userController`, Redux và AuthContext | Giữ nghiệp vụ chính; sửa xác thực, reset mật khẩu và đồng bộ state. |
| Giỏ hàng | `cartController`, `cartModel`, CartPage | Giữ; kiểm tra số lượng, tồn kho, thêm thao tác cập nhật số lượng rõ ràng. |
| Đơn hàng | `orderController`, OrderPage, MyOrderPage, OrderDetailPage | Giữ màn hình và thực thể; sửa tạo đơn, trạng thái, giá và tính nguyên vẹn. |
| Giao hàng/thanh toán | `shippingController`, `paymentController`, các bảng liên kết | Giữ mô hình ban đầu; giới hạn thanh toán demo và chuyển tính tiền về server. |
| Quản trị | AdminProduct, AdminUser, AdminOrder, AdminShipping | Giữ màn hình hữu ích; thêm quản trị metadata tiếng Anh. |
| Mã giảm giá, đánh giá, wishlist, lịch sử | Các route/controller/page tương ứng | Giữ nếu không cản trở tiến độ; kiểm tra nghiệp vụ trước khi dùng. |
| Schema và dữ liệu mẫu | 29 bảng trong `BookHubVN.sql` | Giữ làm nền; bổ sung migration và dataset tiếng Anh riêng. |

Không coi AdminSettings là cấu hình đã hoạt động: nút lưu hiện chỉ hiển thị thông
báo bằng state và `setTimeout`, không lưu qua backend.

## Các lỗi ưu tiên trước khi tái sử dụng

### P0 — xác thực và quyền thao tác

1. `authController.js` và `authMiddleware.js` chứa khóa ký JWT cố định. Chuyển sang
   cấu hình môi trường, dùng thống nhất và kiểm tra thiếu cấu hình khi khởi động.
   Không ghi giá trị khóa vào tài liệu/log.
2. `forgotPassword` trả reset token trực tiếp khi khớp username/email, chưa xác minh
   người yêu cầu kiểm soát email. Reset token dùng chung khóa và chưa phân biệt mục
   đích với access token; `verifyToken` chỉ xác minh chữ ký/hết hạn. Cần luồng xác
   minh và token riêng, hết hạn ngắn, chỉ dùng một lần; có thể tạm ẩn chức năng này
   trong MVP nếu chưa triển khai được đúng.
3. POST `/payment` và POST `/shipping` chỉ có `verifyToken`. Controller nhận
   `orderId` nhưng chưa xác nhận đơn thuộc người mua hoặc người gọi có quyền quản
   trị. Bổ sung kiểm tra quyền tại server.
4. PUT `/order/:orderId` cho người mua truyền các trạng thái như `confirmed`,
   `delivered`. Giới hạn thao tác người mua và quy định chuyển trạng thái hợp lệ.
   Đồng thời thống nhất `canceled`/`cancelled`.

### P0 — tính tiền và checkout

1. `paymentController.createPaymentRecord` nhận `amount` và `payStatus` trực tiếp
   từ trình duyệt. Tính tổng tiền, giảm giá và vận chuyển từ dữ liệu server; xử lý
   kết quả thanh toán demo theo quy tắc rõ ràng.
2. `placeOrder` đọc `Cart_Item.Price`, chưa đọc lại `Book.Price` tại lúc đặt hàng.
   Xác định chính sách giá và lưu snapshot giá được server xác nhận vào chi tiết đơn.
3. OrderPage gọi ba API tạo order → shipping → payment. API tạo order đã commit
   và xóa giỏ trước hai bước sau; lỗi giữa chừng có thể để lại đơn chưa đủ thông
   tin. Gom thao tác tạo checkout demo cần thiết trong một transaction hoặc thiết
   kế trạng thái chờ và khả năng thử lại an toàn.
4. ID order được tìm theo đơn mới nhất của người mua, ID payment theo bản ghi mới
   nhất toàn bảng. Cách này dễ ghép sai khi có yêu cầu đồng thời; dùng định danh
   gắn với chính lần insert/transaction.
5. Kiểm tra tồn kho trong `placeOrder` diễn ra trước transaction. Cần kiểm tra và
   cập nhật trong transaction với cơ chế xử lý cạnh tranh phù hợp.
6. SQL đã có trigger `UpdateStockAfterOrderDetailInsert` trừ tồn kho khi insert
   chi tiết đơn. Khi sửa checkout phải chọn rõ nơi chịu trách nhiệm trừ kho để
   tránh trừ hai lần. Cần quy tắc hoàn kho khi hủy; chưa thấy quy tắc này trong
   các hàm cập nhật trạng thái được đọc.

### P1 — dữ liệu, state và cấu hình

- `cartController` chưa kiểm tra đầy đủ số lượng nguyên dương và tổng số lượng
  sau khi cộng; route giỏ hiện chỉ có GET/POST/DELETE.
- `userSlide.updateUser` lấy `payload.id`, trong khi `/profile` trả `User_ID`.
  Cần thống nhất hợp đồng dữ liệu.
- Có cả AuthContext và Redux quản lý phiên, dẫn tới hai nguồn state. Chọn một
  nguồn chính và điều chỉnh các màn hình liên quan.
- DB host/user/name/port hiện cố định. Thêm biến môi trường khi chuẩn bị deploy.
- Rà soát tên bảng và đường dẫn import trên môi trường phân biệt hoa/thường.
- Thao tác xóa shipping hiện xóa cả order/payment liên quan. Cần điều chỉnh hành
  vi theo nghiệp vụ; ưu tiên giữ lịch sử đơn và trạng thái.
- Script SQL bắt đầu bằng `DROP DATABASE IF EXISTS BookHubVN`. Không dùng làm
  migration cập nhật trên dữ liệu cần giữ. Kiểm tra import trong database demo
  riêng trước khi xây chức năng mới.
- Test frontend hiện tìm chữ “learn react”; không phản ánh ứng dụng thực tế.
  Backend/root có test script mẫu trả lỗi. Cần test nghiệp vụ cho checkout,
  quyền truy cập và thuật toán combo khi sửa các phần này.

## Những phần cần thêm cho StudyShelf English

### Metadata và dữ liệu

- Trình độ, mục tiêu, kỹ năng, ngôn ngữ, vai trò sách, thời lượng học ước tính.
- Hồ sơ nhu cầu và ngân sách người học.
- Mẫu lộ trình/giai đoạn và dữ liệu đề xuất được kiểm duyệt.
- Tập sách tiếng Anh mẫu có đủ dữ liệu để kiểm tra các tình huống khác nhau.

Ưu tiên thêm bảng metadata liên kết `Book_ID` và các bảng quan hệ phù hợp; không
cần thay toàn bộ schema. Chưa chốt migration trước khi kiểm tra import bản cũ.

### Luồng chức năng

1. Người dùng chọn nhu cầu, trình độ, kỹ năng và ngân sách.
2. Server lọc sách hợp lệ, chấm điểm, chọn combo theo ràng buộc.
3. Trình bày sách, lý do chọn, tổng giá, kỹ năng đáp ứng và thứ tự học.
4. Cho thay/xóa sách, tính lại giá và kiểm tra điều kiện.
5. Thêm combo vào giỏ hàng đang có, kiểm tra lại giá/tồn kho khi checkout.

Khởi đầu với một nhóm khách hàng và số ít lộ trình. Nếu dùng tham lam, mô tả là
phương pháp tìm combo phù hợp; không khẳng định luôn tìm được tối ưu toàn cục.
Khi ngân sách không đủ, hiển thị thiếu hụt/giới hạn, không tự vượt ngân sách mà
vẫn gọi kết quả là đáp ứng yêu cầu.

### Giao diện

Giữ cấu trúc trang mua hàng và admin làm nền. Chỉnh thương hiệu, nội dung và
danh mục theo StudyShelf; thêm màn hình nhu cầu và kết quả combo. Đánh giá UI/UX
thực tế sau khi chạy được frontend; chưa có kết luận về chất lượng hiển thị hay
responsive từ lần đọc code này.

## Đối chiếu đề Electronic Commerce CO3027 — học kỳ 261

| Yêu cầu | Phần kế thừa và việc còn lại |
|---|---|
| Part 1: giới thiệu, thị trường, SWOT, khả thi, BMC | Code cũ không thay thế nghiên cứu/báo cáo; cần viết riêng cho StudyShelf. |
| Part 2: doanh thu, giá/BEP, marketing, tài chính/KPI | Cần kế hoạch có giả định và nguồn tham khảo; không suy ra hiệu quả kinh doanh từ việc có website. |
| Part 3: UI/UX và nguyên tắc thiết kế | Có các trang làm nền; cần bản thiết kế và giải thích phù hợp sản phẩm mới. |
| Part 4: demo deploy, quản lý sản phẩm/giỏ/thanh toán/đơn/giao hàng/bảo mật | Có module liên quan; cần sửa lỗi, chạy kiểm thử và deploy để xác nhận. |
| Part 4: source/database/cài đặt | Có source và SQL; README mới ghi quy trình chuẩn bị, cần xác minh trên môi trường chạy được. |
| Part 5: tính năng nâng cao | Thiết kế và đánh giá combo cá nhân hóa; giải thích tác động tới trải nghiệm hoặc kinh doanh. |
| Hồ sơ nộp | Báo cáo PDF, source code, slide, video giới thiệu sản phẩm/dịch vụ. |

Hạn ghi trong PDF: 23:59 ngày 14/11/2026. Các yêu cầu tuân thủ pháp luật và hai
ghi chú từ khóa trong PDF cần xử lý trong báo cáo; không phải yêu cầu viết code.

## Thứ tự thực hiện

1. Cài dependency, cấu hình môi trường và import database demo tách biệt; xác
   minh build, đăng ký/đăng nhập, tìm sách, thêm giỏ, đặt đơn và admin.
2. Sửa các lỗi xác thực, quyền và checkout ưu tiên nêu trên; kiểm thử hồi quy.
3. Bổ sung metadata/dataset tiếng Anh và module đề xuất trong backend Express.
4. Thêm giao diện khảo sát/combo; kết nối luồng mua hàng cũ.
5. Deploy demo và hoàn thiện báo cáo, tài chính, UI/UX, slide, video.

## Kết quả kiểm tra ngày 20/10/2026

- 36/36 file JavaScript backend qua `node --check`.
- Kiểm tra tĩnh import tương đối frontend: không phát hiện đường dẫn thiếu.
  Chưa kiểm chứng export, bundling, đường dẫn phân biệt hoa/thường hoặc runtime.
- `npm run build` frontend dừng vì chưa có `react-scripts` trong node_modules.
- Đã thử `npm ci` backend; tải package từ npm bị chặn với lỗi socket `EACCES`.
  Dependency chưa được cài đủ; chưa thể chạy backend/frontend trong môi trường này.
- Dịch vụ `MySQL80` và Docker đang dừng. Chưa thay đổi dịch vụ hoặc import SQL.
- Chưa chạy end-to-end và chưa xác nhận dữ liệu mẫu/import SQL hợp lệ.

Các vấn đề nêu trên được nhận diện từ code, chưa được chứng minh bằng khai thác
trực tiếp hoặc kiểm thử tích hợp. Cần giữ phân biệt này khi viết báo cáo môn học.
