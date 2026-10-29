# Part 3 — UI/UX StudyShelf English (bản soạn của Bảo)

## 3.1. Thiết kế giao diện

Năm trang home/catalog/detail/cart/checkout có wireframe desktop và mobile tại
`docs/ui/mockups/`; luồng điều hướng tại `docs/ui/storefront-design.md`.
Code phần storefront sử dụng dữ liệu thật từ API hiện có, có loading/error/empty,
giữ bộ lọc trên URL, ngăn mua khi hết hàng và đưa người chưa đăng nhập về form login.
Giỏ/checkout do Khôi triển khai theo hợp đồng chung; khảo sát/combo do Phong triển khai.

## 3.2. Nguyên tắc thiết kế

1. **Bố cục và điều hướng:** cùng header, tủ sách và CTA theo mục tiêu; breadcrumb ở chi tiết;
   filter/sort/page lưu trên URL để chia sẻ và dùng Back/refresh.
2. **Màu:** nền giấy và xanh đậm giúp phân cấp nội dung; nâu dùng làm điểm nhấn.
   Trạng thái luôn có chữ, không chỉ màu. Các token và phép tính tương phản có
   trong tài liệu accessibility.
3. **Typography:** serif cho heading tạo cảm giác nhà sách; sans-serif cho nội dung,
   field và giá để dễ đọc. Font hệ thống không tạo phụ thuộc mạng.
4. **Usability:** nút có nhãn, giá VND rõ, quantity giới hạn theo kho; lỗi request có
   retry; ẩn sách vẫn giữ lịch sử; trạng thái đang lưu chặn thao tác lặp.
5. **Accessibility:** label gắn input, focus-visible, skip link, heading có thứ tự,
   trạng thái role status/alert, ảnh có alt, giảm chuyển động theo thiết lập người dùng.

Mục tiêu tương phản tham khảo [WCAG - Contrast Minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html).

## Minh chứng và giới hạn

- Có 10 SVG wireframe và kiểm thử DOM/service cho các hành vi chính.
- **Chưa có ảnh chụp runtime**: nhóm cần tự chạy ứng dụng, kiểm tra mobile/desktop
  rồi đặt ảnh ở `docs/ui/screenshots/` trước khi ghép báo cáo cuối.
- Không dùng wireframe thay cho bằng chứng checkout hoặc combo đã hoạt động.
- Khôi/Phong chưa ký review thiết kế; bản này chưa phải báo cáo đã nghiệm thu.
