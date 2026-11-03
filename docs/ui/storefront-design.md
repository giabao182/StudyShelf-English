# BAO-01 — Thiết kế cửa hàng StudyShelf English

Ngày 28/10/2026. Branch: `feat/bao-storefront-catalog`. Bản thiết kế chờ Khôi/Phong review.

## Luồng

```mermaid
flowchart LR
  Home[Trang chủ] --> Catalog[Tìm và lọc sách]
  Catalog --> Detail[Chi tiết sách]
  Detail --> Cart[Giỏ hàng - Khôi]
  Home --> Survey[Khảo sát - Phong]
  Survey --> Bundle[Combo và lộ trình - Phong]
  Bundle --> Cart
  Cart --> Checkout[Địa chỉ, giao hàng, thanh toán - Khôi]
  Checkout --> Orders[Đơn hàng - Khôi]
```

## Năm màn hình bắt buộc của đề

| Trang | Desktop | Mobile | Nội dung/thao tác chính | Owner code |
|---|---|---|---|---|
| Trang chủ | Hero 2 cột, lợi ích, sách thật từ API | Một cột, card 2 cột | Tìm sách, xem danh mục, CTA theo mục tiêu | Bảo |
| Danh sách | Bộ lọc bên trái, grid 3 cột | Bộ lọc trên đầu, grid 2 cột | URL giữ search/filter/sort/page; reset; retry | Bảo |
| Chi tiết | Ảnh trái, thông tin/phần mua phải | Ảnh rồi nội dung, nút rõ ràng | Giá/kho, metadata nếu có, quantity, giỏ/yêu thích | Bảo |
| Giỏ hàng | Danh sách và khối tổng tiền | Dòng sách xếp dọc, tổng tiền dưới | Tăng giảm số lượng, xóa, vào checkout | Khôi; mockup Bảo |
| Checkout | Form địa chỉ và summary | Form theo trình tự, summary phía dưới | Chọn giao hàng, coupon, COD/demo, phản hồi kết quả | Khôi; mockup Bảo |

Mỗi trang có SVG desktop/mobile trong `mockups/`. SVG là **wireframe thiết kế**,
không phải ảnh chụp ứng dụng và không chứng minh tính năng của Khôi/Phong đã chạy.

## Hệ thống hình ảnh

- Phong cách editorial cho người tự học/sinh viên: nền giấy, xanh đậm, điểm nhấn nâu.
- Font nội dung Segoe UI/Arial dự phòng; heading Georgia. Không cần tải font bên ngoài.
- Token trong `my-app/src/index.css`: ink `#183c31`, paper `#faf8f2`, muted `#5e6d65`, accent `#93612c`.
- Container tối đa 1240px; gutter 32px desktop, 16px mobile; breakpoint 767/1000px.
- Component chung: BookCard, BookCover, Price, LearningTags, RequestState, PageHeading.
- Dữ liệu giá, tác giả, tồn kho và đánh giá lấy từ API; không gắn cứng doanh số hoặc rating.
- Ảnh lỗi có bìa chữ thay thế và alt; kích thước bìa cố định tỉ lệ 3:4 giảm nhảy bố cục.

## Trạng thái cần review

Loading có role status; lỗi có role alert và retry; rỗng có hướng bỏ lọc.
Sách hết hàng khóa mua; giá không hợp lệ khóa mua; thiếu metadata hiển thị đang cập nhật.
Khi module học tập chưa merge, bộ lọc tương ứng khóa và đường tư vấn có thông báo.
Reset mật khẩu cũ không còn form gọi endpoint chưa xác minh.

## Bàn giao để ghép

Khôi review mockup giỏ/checkout và HTTP payload; Phong review vị trí thông tin
học tập. Cần screenshot runtime sau khi người dùng tự chạy ứng dụng; chưa có
xác nhận trực quan 375/768/1440px trong phiên triển khai này.

## Ví dụ dùng component/token chung

```jsx
import { BookGrid, PageHeading, RequestState } from '../../components/ui/Storefront';

<PageHeading eyebrow="Your collection" title="Tủ sách đã lưu">Sách từ API.</PageHeading>
<BookGrid books={bookDtos} />
<RequestState error={error} retry={refetch} />
```

BookDTO được lấy qua ProductService.toBook/listBooks. Khôi/Phong có thể dùng
`ss-container`, `ss-field`, `ss-button`, `ss-actions` và các token `--ss-*` trong
index.css; không truyền dữ liệu legacy trực tiếp vào BookGrid. Tiền VND nguyên,
`priceVnd=null` là chưa có giá, không được đổi thành miễn phí.

Ví dụ form: `<label className="ss-field">Email<input type="email" required /></label>`.
Mỗi trang dùng một h1, button có type phù hợp và thông báo lỗi có role alert.
Ngưỡng đối chiếu màu chữ thông thường là 4.5:1 theo
[W3C Contrast Minimum](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html);
chỉ kiểm tra token hiện tại, chưa chứng nhận mọi component AntD hoặc trang legacy.
