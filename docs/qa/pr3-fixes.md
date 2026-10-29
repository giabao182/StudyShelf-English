# PR #3 — tích hợp main và sửa lỗi storefront, 29/10/2026

PR của Bảo: https://github.com/giabao182/StudyShelf-English/pull/3

Nhánh làm việc: `fix/bao-pr3-review`, bắt đầu từ commit Bảo `98a1c56`.
Đã merge `origin/main` tại `ad10fed` vào nhánh sửa; giữ nguyên local main.
Commit ghép: `dec5edb`. Không khởi động FE/BE/Docker hay áp migration vào DB người dùng.

## Nguồn review và giới hạn truy cập

Người dùng cung cấp nguyên văn review của phong2201 trên PR #3: lỗi
`axios.create`, phản hồi lưu profile khôi phục phiên cũ, và taxonomy không đồng bộ.
Đã đối chiếu và sửa cả ba tại local. Repo private hiện không truy cập được qua
GitHub API/CLI trong phiên này; fetch/push cuối phiên cũng bị lỗi kết nối 443.
Chưa đăng phản hồi, resolve conversation hay xác nhận reviewer chấp thuận trên GitHub.

### Đối chiếu ba nhận xét của Phong

1. **Trang trắng / Axios:** dùng `import axios from 'axios'` trong code chạy trên
   trình duyệt; chỉ Jest map sang CJS. CRA 5 trước đây xử lý deep import `.cjs`
   như asset, xuất `static/media/axios.cjs` trong manifest dù build thành công.
   Route smoke test bỏ mock Axios thiếu `create`, dùng client thật. Build hiện có
   bước `scripts/check-browser-bundle.cjs`; thử trên artifact cũ đã thất bại đúng
   nguyên nhân. Điều này kiểm tra packaging, chưa thay cho thử browser thực tế.
2. **Profile / phiên:** kiểm tra trực tiếp Redux store ngay sau mỗi await, ngoài
   identity/token ở render và trạng thái mounted; không refresh/dispatch/ghi cache
   nếu phiên đã đổi. Regression gồm logout, đổi tài khoản, thay token trước khi
   React render lại, và đổi tài khoản trong lúc GET refresh đang chờ.
3. **Taxonomy:** FE lấy options từ `/learning/taxonomies`; backend dùng cùng
   `getTaxonomies`, kiểm tra membership/readiness và dùng `rank` để so trình độ.
   Catalog không giữ enum goal/skill/level/language riêng. Dữ liệu hiện hỗ trợ
   EN/EN_VI, A1–C1, GENERAL/IELTS khi ready; VI/BILINGUAL và goal không public bị
   từ chối. Test có taxonomy tùy biến để phát hiện việc hardcode trở lại.

## Sửa lỗi và kiểm thử hồi quy

| Vấn đề được xác nhận | Thay đổi | Bằng chứng |
|---|---|---|
| Conflict sau khi PR #1 vào main | Giữ cả hướng dẫn README; giữ suite auth App.test.js, chuyển route smoke test của Bảo sang catalog/routes.test.jsx | Cả suite auth và storefront/route qua |
| Ngôn ngữ/level/goal hardcode không khớp metadata API | FE và server dùng public taxonomy chung, gồm membership/readiness và rank trình độ | Test EN_VI qua, inactive goal không xuất hiện, không có lựa chọn C2; goal chưa ready trả 400; taxonomy tùy biến không bị enum catalog chặn |
| Helper metadata nhận pool thay vì transaction connection | Không truyền pool; để model Phong tự mở read transaction đúng snapshot | Test spy bảo đảm helper chỉ nhận bookIds, không có option connection là pool |
| Taxonomy lỗi có thể làm người dùng hiểu nhầm danh mục rỗng | Tách query taxonomy khỏi danh mục; có retry, tìm tên/giá vẫn dùng được; goal rỗng không được tự bật | Test API taxonomy lỗi rồi retry thành công; card sách vẫn có; goal khóa khi chưa ready |
| URL page ngoài phạm vi không khớp trang đang hiển thị | Chỉ sau khi lấy kết quả thành công, replace URL bằng trang cuối hợp lệ và giữ bộ lọc | Test search/page=99 tự về page=1, vẫn giữ search |
| Giỏ cũ trả chậm sau logout hoặc sau request mới | Hủy request cũ và bỏ qua phản hồi sau cleanup/abort; reset count theo phiên | Test pending cart → logout → response cũ 9 cuốn vẫn giữ counter 0 |
| Save profile trả muộn khôi phục identity/token sau logout | Kiểm tra Redux store hiện hành trước refresh/dispatch/cache và feedback | Regression logout, đổi tài khoản/token khi PUT pending, đổi tài khoản khi GET pending; không cần đợi React render |
| Chuyển sang sách khác vẫn giữ quantity/notice sách trước | Key ProductDetailComponent theo book ID | Test quantity sai + alert ở sách đầu không còn ở sách kế tiếp; quantity về 1 |
| DTO thiếu ID tạo link undefined; stock sai kiểu/Infinity; giá null bị hiểu là miễn phí | Validate row/ID, chỉ nhận stock là số nguyên an toàn; canonical price null được giữ null | Test malformed row, unsafe stock và mixed canonical-null/legacy price |
| Test migration chỉ chấp nhận 000/030, không phù hợp khi thêm 010 | Dùng danh sách migration thực tế; so hash trên các cột đã có trước migration để vừa cho phép thêm cột vừa phát hiện sửa dữ liệu cũ | Unit snapshot chứng minh thêm cột không tạo false failure, đổi Price vẫn bị phát hiện; chưa chạy integration DB thật |

## Kết quả kiểm tra

- Backend mặc định: **46 pass, 2 integration skip, 0 fail**. Chạy kèm preload
  chặn mọi kết nối DB để xác nhận unit/contract không tự mở MySQL.
- FE: **50 pass trong 8 suite** với CI=true. Bao gồm test auth của Phong, shared
  client của Khôi và các regression storefront/profile của Bảo.
- Production build: **qua với CI=false**. Warning còn ở các module legacy
  AdminOrder/AdminShipping/AdminUser/MyOrder/Order/OrderDetail; không có warning
  mới ở các file storefront vừa sửa. Kiểm tra manifest Axios sau build đã qua;
  cùng checker thất bại đúng lỗi với artifact cũ. Không tắt rule lint hoặc đổi dependency.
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

- Phong review lại bản sửa sau khi đẩy lên PR #3; các conversation chưa được resolve.
- Runtime migration và storefront cùng DB thật; responsive/keyboard trên browser.
- Cart/stock/checkout hoàn chỉnh của Khôi và các trang/seed/engine của Phong vẫn
  theo task riêng; không gắn nhãn hoàn tất từ các sửa tích hợp này.
- Không tự merge PR #3 hoặc tự đánh dấu reviewer đã chấp thuận.

## Phản hồi có thể dán sau khi push bản sửa lên PR #3

Đã xử lý cả ba góp ý:

- Sửa import Axios cho browser; CJS chỉ dành cho Jest. Thêm kiểm tra artifact
  sau build để bắt lại lỗi Axios bị xuất thành file URL, bỏ mock Axios che lỗi.
- Lưu profile kiểm tra trực tiếp phiên/token hiện hành trong Redux sau mỗi await;
  phản hồi cũ không refresh/dispatch/ghi cache. Có regression logout, đổi tài khoản,
  đổi token và đổi tài khoản trong lúc refresh profile.
- Catalog lấy cùng taxonomy public với metadata, không giữ enum riêng;
  hỗ trợ EN/EN_VI và chỉ hiển thị goal ready, so trình độ bằng rank chung.

Đã tích hợp main và xử lý conflict README.md/App.test.js, giữ cả test auth và
storefront. Backend 46 pass/2 DB integration skip; FE 50 pass/8 suite; production
build và kiểm tra Axios artifact qua, còn warning hook legacy. Chưa chạy browser
hay migration/DB integration thật. Nhờ Phong review lại và thử FE thực tế giúp.
