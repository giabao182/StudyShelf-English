# PR #3 — tích hợp main và sửa lỗi storefront, 29/10/2026

PR của Bảo: https://github.com/giabao182/StudyShelf-English/pull/3

Nhánh làm việc: `fix/bao-pr3-review`, bắt đầu từ commit Bảo `98a1c56`.
Đã merge `origin/main` tại `ad10fed` vào nhánh sửa; giữ nguyên local main.
Commit ghép: `dec5edb`. Không khởi động FE/BE/Docker hay áp migration vào DB người dùng.

## Nguồn review và giới hạn truy cập

Git fetch xác nhận PR #3 đang trỏ tới nhánh `feat/bao-storefront-catalog`.
Phiên hiện chưa đọc được reviews, review comments hoặc conversation của repo
private: web/API không truy cập được; chưa có plugin GitHub đã cài/kết nối hay
gh trong môi trường. Đã đề nghị người dùng dán review để xử lý từng nhận xét.

Vì vậy các sửa đổi dưới đây là **lỗi xác nhận từ code và kiểm thử tại máy**, không
khẳng định ai đã comment gì, review nào đã được giải quyết hoặc conversation nào
đã được resolve trên GitHub. Bản ghi này chưa thay thế đối chiếu review thực tế.

## Sửa lỗi và kiểm thử hồi quy

| Vấn đề được xác nhận | Thay đổi | Bằng chứng |
|---|---|---|
| Conflict sau khi PR #1 vào main | Giữ cả hướng dẫn README; giữ suite auth App.test.js, chuyển route smoke test của Bảo sang catalog/routes.test.jsx | Cả suite auth và storefront/route qua |
| Ngôn ngữ/level/goal hardcode không khớp metadata API | Catalog dùng EN/EN_VI, A1–C1, GENERAL/IELTS; FE lấy options từ public taxonomy; server kiểm tra filter theo readiness thật | Test EN_VI qua, inactive goal không xuất hiện, không có lựa chọn C2; goal chưa ready trả 400 |
| Helper metadata nhận pool thay vì transaction connection | Không truyền pool; để model Phong tự mở read transaction đúng snapshot | Test spy bảo đảm helper chỉ nhận bookIds, không có option connection là pool |
| Taxonomy lỗi có thể làm người dùng hiểu nhầm danh mục rỗng | Tách query taxonomy khỏi danh mục; có retry, tìm tên/giá vẫn dùng được; goal rỗng không được tự bật | Test API taxonomy lỗi rồi retry thành công; card sách vẫn có; goal khóa khi chưa ready |
| URL page ngoài phạm vi không khớp trang đang hiển thị | Chỉ sau khi lấy kết quả thành công, replace URL bằng trang cuối hợp lệ và giữ bộ lọc | Test search/page=99 tự về page=1, vẫn giữ search |
| Giỏ cũ trả chậm sau logout hoặc sau request mới | Hủy request cũ và bỏ qua phản hồi sau cleanup/abort; reset count theo phiên | Test pending cart → logout → response cũ 9 cuốn vẫn giữ counter 0 |
| Save profile trả muộn khôi phục identity/token sau logout | Kiểm tra component và identity phiên trước refresh/dispatch và feedback | Test logout khi PUT pending: không refresh profile, không dispatch user/updateUser |
| Chuyển sang sách khác vẫn giữ quantity/notice sách trước | Key ProductDetailComponent theo book ID | Test quantity sai + alert ở sách đầu không còn ở sách kế tiếp; quantity về 1 |
| DTO thiếu ID tạo link undefined; stock sai kiểu/Infinity; giá null bị hiểu là miễn phí | Validate row/ID, chỉ nhận stock là số nguyên an toàn; canonical price null được giữ null | Test malformed row, unsafe stock và mixed canonical-null/legacy price |
| Test migration chỉ chấp nhận 000/030, không phù hợp khi thêm 010 | Dùng danh sách migration thực tế; so hash trên các cột đã có trước migration để vừa cho phép thêm cột vừa phát hiện sửa dữ liệu cũ | Unit snapshot chứng minh thêm cột không tạo false failure, đổi Price vẫn bị phát hiện; chưa chạy integration DB thật |

## Kết quả kiểm tra

- Backend mặc định: **44 pass, 2 integration skip, 0 fail**. Chạy kèm preload
  chặn mọi kết nối DB để xác nhận unit/contract không tự mở MySQL.
- FE: **46 pass trong 8 suite** với CI=true. Bao gồm test auth của Phong, shared
  client của Khôi và các regression storefront/profile của Bảo.
- Production build: **qua với CI=false**. Warning còn ở các module legacy
  AdminOrder/AdminShipping/AdminUser/MyOrder/Order/OrderDetail; không có warning
  mới ở các file storefront vừa sửa. Không tắt rule lint hoặc đổi dependency.
- Không chạy test:integration, server HTTP fixture, browser hoặc migration trên
  MySQL thật. Không dùng kết quả mock thay chứng cứ về SQL/locking runtime.

Lệnh kiểm tra chuẩn:

```powershell
npm.cmd --prefix Back-end test
$env:CI='true'
npm.cmd --prefix my-app test -- --watchAll=false --runInBand
$env:CI='false'
npm.cmd --prefix my-app run build
```

Người dùng tự chạy `npm.cmd --prefix Back-end run test:integration` khi MySQL
fixture đã sẵn sàng và có chủ đích. Lệnh này tạo/xóa database test riêng, không
nằm trong bộ test mặc định. Từ nhánh đã ghép, runner áp cả 000/010/030 chưa có
history, không chỉ 030; không xóa volume hay import lại BookHubVN.sql để nâng cấp.

## Còn cần đối chiếu

- Review/comment thực tế của PR #3: đang chờ nội dung hoặc kết nối GitHub có quyền.
- Runtime migration và storefront cùng DB thật; responsive/keyboard trên browser.
- Cart/stock/checkout hoàn chỉnh của Khôi và các trang/seed/engine của Phong vẫn
  theo task riêng; không gắn nhãn hoàn tất từ các sửa tích hợp này.
- Không tự merge PR #3 hoặc resolve conversation khi chưa đọc được nhận xét.
