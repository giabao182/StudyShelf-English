# BAO-15 — Kiểm tra điều hướng

Các route storefront, profile/phones, wishlist/history/review, cart/checkout/order,
learning-profile/recommendations/bundles và admin vẫn được đăng ký. Admin giữ
isPrivate; module Phong chưa merge hiển thị trạng thái có đường quay lại.

Test tự động kiểm tra đường dẫn cơ bản, URL filter/pagination, tìm kiếm ký tự đặc
biệt, lỗi API có retry, quantity và trạng thái hết hàng. Không coi kiểm thử route
là đã xác nhận refresh rewrite trên hosting hoặc quyền BE.

| Case cần chạy bằng browser | Người sửa |
|---|---|
| Login/refresh/logout nhất quán, redirect quay lại | Phong FE / Khôi BE |
| Link home/list/detail, filter Back/refresh, 404 | Bảo |
| Combo -> cart -> checkout, giá thay đổi và hết kho | Khôi / Phong |
| User A không đọc đơn/bundle user B | Khôi order / Phong bundle |
| Refresh một deep link trên hosting | Khôi deploy / Bảo route |

Chưa chạy browser hoặc hosting trong phiên này; nhóm ghi kết quả và ảnh ở đây
sau khi tự chạy. Không đánh dấu những case trên là Passed chỉ từ code review.
