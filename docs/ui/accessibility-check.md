# Kiểm tra accessibility và responsive

## Đã triển khai trong phần Bảo

- Skip link tới main; điều hướng bằng link/button thực.
- Field có label, ảnh có alt; lỗi/status có vùng thông báo.
- Giá được format VND, không dùng màu là dấu hiệu duy nhất.
- Focus-visible; điều khiển chính tối thiểu 44px; reduced-motion.
- Grid/gutter cho mobile/tablet/desktop; table quản trị cuộn trong khung.
- Metadata chưa sẵn sàng không được thay bằng dữ liệu giả.

## Cần nhóm kiểm tra trên browser

- [ ] 375, 768, 1440px không tràn ngang; phóng chữ/zoom không mất nội dung.
- [ ] Tab/Shift+Tab/Enter/Space tới toàn bộ thao tác; focus không bị che.
- [ ] Dropdown account, modal admin và select multiple dùng được bàn phím.
- [ ] Ảnh lỗi, API mất kết nối, dữ liệu dài, giỏ rỗng.
- [ ] Screen reader đọc label, role alert/status và trạng thái pagination.
- [ ] Cart/checkout và các trang Khôi/Phong dùng cùng quy tắc.

Phép tính tương phản token được ghi trong `contrast-ratios.csv`. Đây không thay
thế audit WCAG đầy đủ hoặc kiểm tra layout bằng browser.
