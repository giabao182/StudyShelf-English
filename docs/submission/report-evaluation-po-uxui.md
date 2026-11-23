### Part 1: Project Introduction & Planning (1.5 điểm)

**Điểm mạnh:**

- Xác định rõ mô hình **B2C** bán sách tiếng Anh vật lý tại Việt Nam (General English & IELTS, trình độ A1–C1, 7 thẻ kỹ năng, ngôn ngữ EN hoặc EN-VI; ghi rõ TOEIC đang `inactive`).
- Phân tích **SWOT (Table 2)** và **Business Model Canvas (Figure 1, trang 5)** trình bày sạch, cân đối, đúng trọng tâm nỗi đau người tự học (mua nhầm sách lệch trình độ hoặc sai thứ tự).
- **Mục 1.1.6 (Pháp lý VN)** là điểm cộng rất lớn: trích dẫn chính xác Luật 122/2025/QH15 (hiệu lực 1/7/2026), Luật 91/2025/QH15 (hiệu lực 1/1/2026) và Luật 19/2023/QH15 (hiệu lực 1/7/2024).

**Khoảng trống cần bổ sung:**

- **Đối thủ cạnh tranh (Table 1):** Mới chỉ đối chiếu **FAHASA** và **Cambridge**, bỏ qua các kênh sinh viên Việt Nam thực sự mua sách hàng ngày là **Tiki, Shopee Mall, Fahasa.com / sàn TMĐT** (nơi cạnh tranh trực tiếp về giá và tốc độ giao).
- **Thiếu số liệu Market Sizing (TAM/SAM/SOM)** và **bằng chứng khảo sát sơ cấp**: Phần 2.3 ghi kế hoạch phỏng vấn 30–50 người học vẫn ở thì tương lai, chưa có số liệu định lượng chứng minh _Problem Statement_ trước khi xây sản phẩm.

---

### Part 2: Business Development Plan (4.0 điểm)

**Điểm mạnh:**

- **Mô hình doanh thu & BEP (Mục 2.1–2.2):** Tách bạch phí ship thu hộ (pass-through), công cụ gợi ý miễn phí. Phép tính **BEP = 165 đơn/tháng** (`14,000,000 / 85,000 = 164.71`, doanh thu hòa vốn VND 57,750,000/tháng) chuẩn xác và có **bảng phân tích độ nhạy (Table 5)** (giá vốn +10% → BEP 229 đơn; định phí +20% → BEP 198 đơn).
- **Kế hoạch 12 tháng & KPIs (Table 7, 9, 10):** Lộ trình rõ ràng (có lãi tháng từ Tháng 4 với 0.45M, hòa vốn lũy kế Tháng 7, đỉnh thâm hụt lũy kế 18.2M ở Tháng 3). Bảng 9 KPI có công thức và công cụ đo cụ thể.

**Khoảng trống (Góc nhìn Product Owner):**

- **Mâu thuẫn Traffic vs. Ngân sách Marketing:** Trong **Table 9**, lượng truy cập tăng gấp 15 lần (từ 2,000 lên 30,000 lượt/tháng vào Tháng 12), nhưng ngân sách Marketing trong định phí (**Table 3 & Mục 2.3**) giữ cố định **3,000,000 VND/tháng** (~100 VND/visitor ở Tháng 12). Nếu không giải thích tỷ trọng traffic đến từ SEO tự nhiên / viral TikTok so với Paid Ads, giám khảo sẽ đánh giá giả định này thiếu thực tế.
- **Chiến lược giá & Bundling (Mục 2.2.1):** Nói "competitive pricing" nhưng **không có bảng so sánh giá bán dự kiến** của 2–3 đầu sách mẫu so với giá bìa / Tiki / FAHASA. Ngoài ra, "bundling" hiện chỉ là cộng giá từng cuốn, chưa có ưu đãi giá theo combo (ví dụ giảm 5% khi mua đủ lộ trình) để tăng AOV.
- **Thiếu vốn lưu động ban đầu (Working Capital):** Table 8 ghi nhận trung thực là chưa báo giá vốn nhập kho ban đầu và công dev sinh viên, nhưng với mô hình bán sách vật lý, PO cần nêu rõ **ước tính vốn nhập lô hàng đầu tiên** (ví dụ tồn kho an toàn cho 32+ đầu sách) để chứng minh tính khả thi dòng tiền.

---

### Part 3: System Design (1.5 điểm)

**Điểm mạnh:**

- Cung cấp đủ 5 màn hình bắt buộc (**Figures 2–6**: Homepage, Product Listing, Product Details, Shopping Cart, Checkout) bằng giao diện chạy thật, kèm mô tả các trạng thái `loading / empty / error`.
- **Visual Design Principles (Table 11):** Hệ màu `#FAF8F2` (nền giấy), `#183C31` (xanh đậm, độ tương phản **11.43:1**), `#93612C` (nâu, **4.96:1**) đạt chuẩn **WCAG 2.1 AA**.

**Khoảng trống (Góc nhìn UX/UI Designer — kiểm tra trực quan Figures 2–6):**

- **Lỗi nhất quán Design System (nghiêm trọng về mặt UI):** Ở **Homepage (Figure 2)** và **Product Details (Figure 4)**, nút hành động chính (Primary CTA) dùng đúng màu thương hiệu xanh đậm `#183C31`. Tuy nhiên sang **Shopping Cart (Figure 5)** nút `"Tiếp tục thanh toán"` và **Checkout (Figure 6)** nút `"Đặt hàng"` lại bị rơi về màu **xanh dương mặc định của Ant Design (`#1677ff`)**. Đây là lỗi quên cấu hình `colorPrimary` đồng bộ trong `ConfigProvider` của Ant Design.
- **Thiếu màn hình cốt lõi (USP):** Phần 3.1 chỉ chụp 5 màn hình TMĐT truyền thống mà **bỏ sót ảnh chụp giao diện Recommendation Quiz / Lộ trình học** — thứ tạo nên sự khác biệt của StudyShelf.
- **Thiếu bằng chứng Responsive Mobile:** Table 11 cam kết thiết kế responsive, nhưng toàn bộ báo cáo chỉ có ảnh chụp màn hình Desktop.
- **Chi tiết nhỏ gây giảm độ tin cậy (Trust & Polish):**
  - **Figure 3 & 4:** Bìa sách là khối màu chữ typographic (`#183C31`) thay vì ảnh bìa thật (hợp lý để tránh bản quyền ở bản demo, nhưng nên giải thích ngắn gọn trong báo cáo). Ngoài ra Figure 3 hiện `"66 cuốn sách"` trong khi phần 1.1.5 ghi `"32 sourced seed editions"` (dễ gây hiểu nhầm nếu không chú thích DB có thêm bản ghi test).
  - **Figure 6 (Checkout):** Tên người nhận điền sẵn `"hanh_h"` (giống username kỹ thuật) và có thêm nút `"Cập nhật báo giá"` dễ gây ma sát (friction) cho người dùng ở bước cuối phễu mua hàng.
  - Thiếu ảnh chân trang (Footer) hiển thị thông tin người bán, chính sách đổi trả & bảo mật — vốn là yêu cầu bắt buộc của quy định TMĐT Việt Nam đã nêu ở Mục 1.1.6.

---

### Part 4: Implementation (2.0 điểm)

**Điểm mạnh:**

- Stack hiện đại và rõ ràng: React 19, Redux Toolkit, Ant Design, Express 5, Node 24, MySQL 8.4, Nginx, Docker Compose; có link repo GitHub, file `BookHubVN.sql` và hướng dẫn cài đặt chi tiết (`INSTALLATION-INSTRUCTIONS.md`).
- **Bảo mật & Toàn vẹn dữ liệu (Mục 4.1.3):** Áp dụng DB transactions + row locking (tránh bán âm kho), idempotency keys, bcrypt, JWT 1h, parameterized SQL, và chặn stale-response ở frontend.

**Khoảng trống:**

- **Test lịch sử (Mục 4.1.5):** Bộ 171 backend tests + 110 frontend tests được chạy ở bản trước với DB/mail stub, chưa chạy lại trên commit baseline `49b91cf`.
- Thanh toán và vận chuyển đang là quy tắc tĩnh/mô phỏng (chưa nối sandbox VNPay/MoMo hay API hãng vận chuyển), và chưa có ảnh chụp màn hình **trang Admin** (dù Table 13 có mô tả chức năng quản lý sản phẩm/đơn hàng).

---

### Part 5: Advanced Features (1.0 điểm)

**Điểm mạnh:**

- Giải trình rất thuyết phục: **Constraint-aware rule-based recommender** (Table 15 gồm 7 bước), công thức chấm điểm rõ ràng `score = round1[100(0.35T + 0.25L + 0.20K + 0.10R + 0.10B)]`, đảm bảo **prerequisite closure** (sách nền tảng phải đi trước) và loại bỏ chu trình (cyclic rejection), kết hợp duyệt vét cạn (`<= 15`) và bounded greedy (`> 15`).
- Benchmark cụ thể trên 20 profiles: trung bình **184.04 ms**, chậm nhất **678.33 ms** (P17).

**Khoảng trống:**

- Chưa có đánh giá người dùng thật (usability test hoặc so sánh tỷ lệ chuyển đổi giữa nhóm dùng bộ gợi ý vs. tự tìm sách) để chứng minh hiệu quả UX/kinh doanh thực tế ngoài mặt thuật toán.

---

## Danh sách việc cần sửa nhanh trước khi nộp / bảo vệ (Quick Wins)

1. **Sửa lỗi chính tả trang bìa:** `"CC01 - Group Hello Worl"` → `"CC01 - Group Hello World"` (lỗi đập vào mắt ngay trang 1).
2. **Đồng bộ màu Primary Button trong Ant Design:** Cấu hình token `colorPrimary: '#183C31'` để nút `"Tiếp tục thanh toán"` (Cart) và `"Đặt hàng"` (Checkout) khớp màu thương hiệu với Homepage/Details, rồi chụp lại Figure 5 & 6.
3. **Bổ sung 2 ảnh chụp màn hình quan trọng:** (a) Giao diện **Chọn lộ trình / Recommendation result** (chứng minh Part 5 trên UI) và (b) **1–2 khung hình Mobile view** (chứng minh responsive ở Part 3).
4. **Giải thích chênh lệch số liệu & ngôn ngữ:**
   - Chú thích ngắn lý do ảnh UI là tiếng Việt (đúng đối tượng khách hàng mục tiêu tại VN) trong khi báo cáo viết tiếng Anh.
   - Giải thích `"66 cuốn sách"` trên giao diện Listing vs `"32 sourced editions"` trong seed data.
5. **Bổ sung 1 bảng nhỏ ở Part 2:** So sánh giá dự kiến của 3 cuốn sách mẫu với FAHASA/Tiki/Shopee và giải thích cách SEO/cộng đồng gánh phần tăng trưởng traffic từ 2,000 lên 30,000 lượt khi Paid Ads giữ ở mức 3 triệu/tháng.
