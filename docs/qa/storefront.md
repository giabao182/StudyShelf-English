# BAO-16 — Kiểm thử và cách xem branch

Branch: `feat/bao-storefront-catalog`.

## Kiểm tra tự động

```powershell
npm.cmd --prefix Back-end test
$env:CI='true'
npm.cmd --prefix my-app test -- --watchAll=false --runInBand
$env:CI='false'
npm.cmd --prefix my-app run build
```

Các test backend catalog dùng pool/transaction fixture; không kết nối hay sửa
database demo. Test FE dùng jsdom và request mock; không khởi động dev server.
Kết quả ngày 28/10/2026: backend 21/21 qua; FE 18/18 qua trong 5 suite;
production build qua với CI=false. CI=true build còn bị chặn bởi các cảnh báo hook
cũ trong App.js và các module đơn hàng/admin của Khôi; phần Bảo không có lint warning.
Không tắt rule lint, không chỉnh package hoặc lockfile.

Backend test kiểm tra validation, SQL tham số hóa/public status, transaction rollback,
ISBN và stock delegation. FE test kiểm tra URL/filter/pagination/error, quantity/giỏ,
mapping giá, cập nhật hồ sơ chỉ các trường được phép và UI reset không phát token.
Kiểm tra auth refresh/role thật vẫn chờ PHONG-02/KHOI-03 và chạy tích hợp.

## Nhóm tự chạy sau khi review

1. Kiểm tra JWT_SECRET theo README của Khôi; MySQL đã sẵn sàng.
2. Từ root repo, chạy `npm.cmd --prefix Back-end run migrate` để áp các migration chưa chạy, gồm 010; kiểm tra danh sách trước.
3. Tự chạy BE/FE theo README; không cần cài thư viện mới cho phần Bảo.
4. Thử sách ẩn, tạo/sửa/hiện lại, nhập số/URL sai, cập nhật mô tả không đổi kho.
5. Kiểm tra tìm/lọc/Back/refresh, native form, responsive/keyboard và ảnh lỗi.
6. Ghép metadata/stock/CartService/trang học tập khi Khôi/Phong merge.

Chưa có xác nhận migration SQL trên MySQL thật, screenshot runtime hoặc review
của hai thành viên. Không dùng unit test thay bằng chứng những mục đó.
