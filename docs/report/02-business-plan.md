# CHƯƠNG 2: KẾ HOẠCH PHÁT TRIỂN KINH DOANH VÀ DỰ PHÓNG TÀI CHÍNH (PART 2)

> **Mã công việc:** R02  
> **Người thực hiện:** Khôi (Backend & Financial Modeling Lead) & Phong (Business Analyst)  
> **Người rà soát:** Bảo (Project Lead)  
> **Học phần:** Thương mại điện tử (CO3027) — Học kỳ 261  
> **Mô hình kinh doanh:** B2C (Business-to-Consumer)  

---

## 2.1. MÔ HÌNH DOANH THU (REVENUE MODEL)

StudyShelf English vận hành theo mô hình sàn thương mại điện tử chuyên biệt (Vertical E-commerce) B2C. Nền tảng tạo ra dòng tiền bền vững thông qua 3 nguồn doanh thu chính:

```mermaid
flowchart LR
    A["Mô hình Doanh thu StudyShelf English"] --> B["1. Bán lẻ tài liệu in (Retail Sales)"]
    A --> C["2. Bán trọn gói Combo học tập (Bundle Sales)"]
    A --> D["3. Phí dịch vụ & Vận chuyển (Fulfillment & Shipping)"]
    
    B --> B1["Biên lợi nhuận gộp: 25% - 28%<br>Giá trung bình: 130.000 VNĐ/cuốn"]
    C --> C1["Giá niêm yết chuẩn & Coupon riêng<br>AOV: 360.000 - 520.000 VNĐ/combo<br>Biên lợi nhuận gộp: 20% - 22%"]
    D --> D1["Giao hàng tiêu chuẩn: 25.000 VNĐ<br>Giao hàng hỏa tốc: 40.000 VNĐ"]
```

### 1. Doanh thu bán lẻ sách in chính hãng (Single Book Sales)
- **Cơ chế:** Nhập sách trực tiếp từ các nhà xuất bản uy tín (Cambridge, Oxford, Collins, Macmillan, NXB Tổng Hợp TP.HCM) với mức chiết khấu thương mại từ 30% đến 40% so với giá bìa niêm yết (MSRP).
- **Biên lợi nhuận gộp (Gross Margin):** Đạt khoảng 25% – 30% sau khi áp dụng các chương trình ưu đãi giá cạnh tranh.
- **Quy mô:** Phục vụ nhóm khách hàng chỉ có nhu cầu mua bổ sung 1 cuốn sách cụ thể còn thiếu trong quá trình tự học.

### 2. Doanh thu bán trọn gói combo học tập cá nhân hóa (Personalized Learning Bundles)
- **Cơ chế (Nguồn thu cốt lõi):** Người học tham gia khảo sát mục tiêu (IELTS, TOEIC, Giao tiếp) và ngân sách để hệ thống gợi ý trọn bộ từ 2 đến 4 cuốn sách bổ trợ nhau theo thứ tự logic. Combo được bán theo giá niêm yết chuẩn của từng đầu sách, đồng thời hỗ trợ áp dụng mã giảm giá (coupon) riêng biệt.
- **Lợi thế kinh tế:**
  - **Tăng giá trị đơn hàng trung bình (Average Order Value - AOV):** Đạt từ 350.000 VNĐ đến 520.000 VNĐ/đơn (so với 130.000 VNĐ của đơn mua lẻ).
  - **Tối ưu chi phí bao bì và đóng gói:** Gom nhiều sách vào cùng một kiện hàng giúp giảm 40% chi phí xử lý đơn (fulfillment cost) trên mỗi đầu sách.
  - **Biên lợi nhuận gộp thực tế:** Đạt 20% – 22% trên tổng giá trị combo.

### 3. Phụ thu dịch vụ đóng gói & Vận chuyển (Fulfillment & Shipping)
- **Giao hàng tiêu chuẩn (Standard Shipping):** Phí 25.000 VNĐ/đơn (thời gian 2–3 ngày). Miễn phí vận chuyển cho đơn hàng từ 400.000 VNĐ trở lên (trợ giá từ biên lợi nhuận của combo).
- **Giao hàng hỏa tốc nội thành (Express Shipping):** Phí 40.000 VNĐ/đơn (giao trong 4–6 giờ).
- Nền tảng liên kết với các đối tác giao vận (GHTK, Viettel Post) theo hợp đồng thương mại điện tử để hưởng mức cước ưu đãi.

---

## 2.2. CHIẾN LƯỢC ĐỊNH GIÁ VÀ PHÂN TÍCH ĐIỂM HÒA VỐN (PRICING & BREAK-EVEN POINT ANALYSIS)

### 2.2.1. Chiến lược định giá áp dụng

Nhóm kết hợp 3 chiến lược định giá khoa học nhằm vừa thu hút khách hàng mới, vừa tối đa hóa giá trị vòng đời khách hàng:

1. **Chiến lược định giá gói giải pháp (Bundling Pricing Strategy):**
   - Đóng gói các đầu sách theo lộ trình hoàn chỉnh (ví dụ: *Ngữ pháp nền tảng + Từ vựng chuyên sâu + Sách luyện đề*) theo giá niêm yết chuẩn và hỗ trợ áp dụng mã giảm giá / coupon riêng biệt cho đơn hàng combo.
   - Thúc đẩy tâm lý "mua trọn gói để tiết kiệm tiền và thời gian", loại bỏ sự ngập ngừng khi phải đắn đo từng cuốn riêng lẻ.
2. **Chiến lược định giá thâm nhập thị trường (Penetration Pricing):**
   - Áp dụng mức giá cạnh tranh trực tiếp đối với các cuốn sách giáo trình "bán chạy" (bestsellers) như *Cambridge IELTS 16–19*, *English Grammar in Use*, *Destination B1/B2* với biên lợi nhuận mỏng (15–18%) trong giai đoạn đầu nhằm kích thích người dùng tạo đơn hàng đầu tiên (First Purchase).
3. **Chiến lược định giá theo ngưỡng ngân sách người học (Value-based Budget Boundary):**
   - Hệ thống cam kết cứng: Tổng số tiền combo sách gợi ý $100\%$ không bao giờ vượt quá ngân sách do người học khai báo trong khảo sát. Thuật toán tự động tìm tổ hợp sách tối ưu nhất trong tầm tiền của sinh viên.

---

### 2.2.2. Dự toán cơ cấu chi phí (Cost Estimation)

Chi phí hoạt động của StudyShelf English được bóc tách rõ ràng giữa **Định phí (Fixed Costs)** và **Biến phí (Variable Costs)** dựa trên mặt bằng chi phí thực tế tại Việt Nam:

#### A. Định phí hàng tháng (Monthly Fixed Costs - $FC$)

| STT | Khoản mục định phí | Mô tả chi tiết | Số tiền (VNĐ/tháng) | Ghi chú & Nguồn tham chiếu |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Hạ tầng máy chủ & Cơ sở dữ liệu** | Cloud Hosting (Vercel Pro + Render API Server + Managed MySQL DB) | 1.250.000 | Gói tiêu chuẩn doanh nghiệp nhỏ |
| 2 | **Tên miền & Chứng chỉ bảo mật** | Tên miền `.vn` + Cloudflare Enterprise CDN & SSL | 250.000 | Chi phí phân bổ hàng năm |
| 3 | **Chi phí kho bãi & Điểm xử lý đơn** | Thuê không gian lưu trữ và đóng gói nhỏ gần khu đại học | 4.000.000 | 25 $m^2$ khu vực Làng Đại học / Q.10 |
| 4 | **Lương nhân sự vận hành cốt lõi** | 1 nhân sự vận hành kho & chăm sóc khách hàng (Part-time sinh viên) | 4.500.000 | 25.000 VNĐ/giờ x 180 giờ/tháng |
| 5 | **Phần mềm & Công cụ quản trị** | Email marketing, phần mềm kế toán bán hàng, công cụ giám sát | 1.000.000 | SaaS chi phí cố định |
| 6 | **Marketing cố định & Xây dựng thương hiệu** | Duy trì kênh mạng xã hội, thiết kế nội dung đồ họa tự học | 3.000.000 | Ngân sách sáng tạo nội dung |
| | **TỔNG ĐỊNH PHÍ HÀNG THÁNG ($FC$)** | | **14.000.000 VNĐ** | Phân bổ 168.000.000 VNĐ/năm |

#### B. Biến phí trên mỗi đơn hàng (Variable Costs per Order - $VC$)

Tính trên đơn hàng tiêu chuẩn có giá trị trung bình (AOV) là **350.000 VNĐ** (khoảng 2.2 cuốn sách/đơn):

| STT | Khoản mục biến phí | Tỷ lệ / Đơn giá | Số tiền trên 1 đơn hàng (VNĐ) |
| :---: | :--- | :--- | :---: |
| 1 | **Giá vốn hàng bán (COGS)** | 68% doanh thu bán sách (chiết khấu nhập sách 32%) | 238.000 |
| 2 | **Vật tư đóng gói & Bảo vệ sách** | Hộp carton sóng, màng xốp bong bóng, băng keo logo, bookmark quà tặng | 8.000 |
| 3 | **Phí cổng thanh toán / Thu hộ COD** | Phí giao dịch đối tác thanh toán (khoảng 1.5% giá trị đơn) | 5.250 |
| 4 | **Bù lỗ trợ giá vận chuyển** | Trợ giá 1 phần cước giao hàng cho đơn combo trên 400k (trung bình) | 6.750 |
| 5 | **Chi phí hao hụt & Dự phòng hoàn hàng** | Tỷ lệ hư hại/hủy đơn khoảng 2.0% | 7.000 |
| | **TỔNG BIẾN PHÍ TRÊN 1 ĐƠN ($VC$)** | **Tương đương 75.7% giá bán** | **265.000 VNĐ** |

---

### 2.2.3. Tính toán Điểm hòa vốn (Break-even Point - BEP)

#### A. Các thông số đầu vào cơ bản:
- **Giá bán trung bình của một đơn hàng ($P$):** $350.000\text{ VNĐ}$
- **Biến phí trung bình trên một đơn hàng ($VC$):** $265.000\text{ VNĐ}$
- **Lợi nhuận đóng góp trên mỗi đơn hàng ($CM$ - Contribution Margin):**
  $$CM = P - VC = 350.000 - 265.000 = 85.000\text{ VNĐ/đơn}$$
- **Tỷ lệ lợi nhuận đóng góp ($CMR$ - Contribution Margin Ratio):**
  $$CMR = \frac{CM}{P} = \frac{85.000}{350.000} \approx 24.286\%$$
- **Tổng định phí hàng tháng ($FC$):** $14.000.000\text{ VNĐ}$

#### B. Công thức và kết quả tính Điểm hòa vốn:

1. **Điểm hòa vốn theo số lượng đơn hàng ($BEP_{\text{orders}}$):**
   $$BEP_{\text{orders}} = \frac{FC}{CM} = \frac{14.000.000}{85.000} \approx 164.7 \implies \mathbf{165\text{ đơn hàng/tháng}}$$
   *(Tương đương khoảng **5.5 đơn hàng/ngày**)*

2. **Điểm hòa vốn theo số lượng cuốn sách ($BEP_{\text{books}}$):**
   - Với trung bình $2.2$ cuốn/đơn:
   $$BEP_{\text{books}} = 165 \times 2.2 \approx \mathbf{363\text{ cuốn sách/tháng}}$$

3. **Điểm hòa vốn theo doanh thu hàng tháng ($BEP_{\text{revenue}}$):**
   $$BEP_{\text{revenue}} = \frac{FC}{CMR} = \frac{14.000.000}{0.24286} \approx \mathbf{57.645.000\text{ VNĐ/tháng}}$$

#### C. Bảng phân tích độ nhạy của Điểm hòa vốn theo 3 kịch bản:

| Chỉ số phân tích | Kịch bản Thận trọng (Pessimistic) | Kịch bản Cơ sở (Base Case) | Kịch bản Tích cực (Optimistic) |
| :--- | :---: | :---: | :---: |
| **Giá trị đơn hàng trung bình (AOV)** | 280.000 VNĐ | 350.000 VNĐ | 420.000 VNĐ |
| **Biến phí trên mỗi đơn ($VC$)** | 218.000 VNĐ | 265.000 VNĐ | 310.000 VNĐ |
| **Lợi nhuận đóng góp ($CM$)** | 62.000 VNĐ | 85.000 VNĐ | 110.000 VNĐ |
| **Định phí hàng tháng ($FC$)** | 15.000.000 VNĐ | 14.000.000 VNĐ | 13.500.000 VNĐ |
| **Số đơn hàng để hòa vốn ($BEP_{\text{orders}}$)** | **242 đơn/tháng** (8.1 đơn/ngày) | **165 đơn/tháng** (5.5 đơn/ngày) | **123 đơn/tháng** (4.1 đơn/ngày) |
| **Doanh thu để hòa vốn ($BEP_{\text{revenue}}$)** | **67.760.000 VNĐ** | **57.750.000 VNĐ** | **51.660.000 VNĐ** |

> [!NOTE]
> **Phân định rõ 2 kịch bản tính toán Điểm hòa vốn (BEP):**
> - **Kịch bản Khởi điểm Tinh gọn (Lean / Pilot BMC - Chương 1):** Thiết kế cho giai đoạn chạy thử nghiệm ban đầu của nhóm sinh viên sáng lập với định phí tối giản $FC \approx 3.5 - 5.0\text{ triệu VNĐ/tháng}$ (chỉ gồm cloud hosting cơ bản và chi phí quản lý tối thiểu do nhóm kiêm nhiệm). Với mức đóng góp $\sim 90.000\text{ VNĐ/combo}$, điểm hòa vốn tinh gọn chỉ cần **$40 - 55\text{ combo/tháng}$**.
> - **Kịch bản Kế hoạch Mở rộng 12 Tháng (P&L 12-Month Expansion Plan - Chương 2):** Thiết kế cho mô hình thương mại chính thức vận hành chuyên nghiệp với định phí chuẩn hóa $FC = 14.000.000\text{ VNĐ/tháng}$ (bao gồm chi phí thuê kho nhỏ, chi phí đóng gói, nhân sự vận hành part-time, marketing và hạ tầng cloud chịu tải cao). Điểm hòa vốn kế hoạch tương ứng là **$BEP = 165\text{ đơn hàng/tháng}$** (doanh thu hòa vốn $\approx 57.65\text{ triệu VNĐ/tháng}$).

### 2.2.4. Giải thích các giả định kinh tế sử dụng
1. **Giá nhập sách ổn định:** Ký kết hợp đồng đại lý cấp 2 với nhà phát hành sách để giữ mức chiết khấu ổn định tối thiểu 30% trong suốt 12 tháng đầu.
2. **Tỷ lệ hoàn trả thấp (< 3%):** Do hệ thống tư vấn theo đúng trình độ CEFR và giải thích minh bạch trước khi mua, tỷ lệ người dùng thất vọng đổi trả sách được khống chế ở mức rất thấp so với thị trường thời trang hay mỹ phẩm.
3. **Không tính chi phí tồn kho chết:** Áp dụng phương thức nhập hàng linh hoạt (Just-in-time) với nhà phân phối nội thành cho các đầu sách ít phổ biến; chỉ lưu kho sẵn 20 đầu sách thuộc diện bestsellers.

---

## 2.3. CHIẾN LƯỢC TIẾP THỊ VÀ BÁN HÀNG (MARKETING STRATEGIES)

```mermaid
flowchart TD
    subgraph Awareness ["1. Nhận thức (Awareness)"]
        A1["SEO bài viết lộ trình tự học IELTS/TOEIC"]
        A2["Video ngắn TikTok / Reels chia sẻ lỗi sai khi tự mua sách"]
        A3["Bài đăng trên các Group sinh viên & CLB Tiếng Anh"]
    end
    subgraph Consideration ["2. Cân nhắc (Consideration)"]
        B1["Trải nghiệm làm Khảo sát Nhu cầu học tập miễn phí"]
        B2["Xem Combo sách cá nhân hóa với lời giải thích minh bạch"]
        B3["Xem combo chuẩn hóa theo giá niêm yết và cam kết ngân sách"]
    end
    subgraph Conversion ["3. Mua hàng (Conversion)"]
        C1["Quy trình Checkout 1 trang mượt mà"]
        C2["Thanh toán linh hoạt: COD hoặc Chuyển khoản mô phỏng"]
        C3["Voucher giảm 10k cho đơn hàng combo đầu tiên"]
    end
    subgraph Retention ["4. Giữ chân (Retention)"]
        D1["Hồ sơ học tập lưu vết các cuốn đã học"]
        D2["Gợi ý bước học tiếp theo khi hoàn thành sách nền tảng"]
        D3["Chính sách đổi trả trong 7 ngày nếu sách lỗi in ấn"]
    end

    Awareness --> Consideration --> Conversion --> Retention
```

### 2.3.1. Định vị thị trường mục tiêu (Positioning)
- **Tuyên ngôn định vị:** *"StudyShelf English — Nền tảng thương mại điện tử chuyên biệt giúp người tự học tiếng Anh chọn đúng bộ sách theo đúng trình độ, có lộ trình thứ tự và không vượt ngân sách."*
- **Khác biệt hóa:** Chúng tôi không cạnh tranh bằng việc có hàng triệu đầu sách linh tinh như sàn tổng hợp, mà cạnh tranh bằng **chất lượng gói giải pháp tự học cá nhân hóa**.

### 2.3.2. Các kênh tiếp thị triển khai (Marketing Channels)

1. **Tiếp thị nội dung hữu cơ (Organic Content & SEO) — Tỷ trọng 40%:**
   - Xây dựng cụm bài viết chuyên sâu: *"Lộ trình tự học IELTS 6.5 từ con số 0"*, *"Top 3 cuốn sách ngữ pháp chuẩn Cambridge cho người mất gốc"*.
   - Tối ưu hóa từ khóa dài (Long-tail keywords) có ý định mua cao như: *mua combo sách IELTS giá sinh viên*, *bộ sách tự học TOEIC 4 kỹ năng có lộ trình*.
2. **Mạng xã hội và Video ngắn (Social & Short-form Video) — Tỷ trọng 35%:**
   - **Kênh TikTok / YouTube Shorts:** Sản xuất các video tình huống thực tế: *"3 sai lầm khiến bạn tốn tiền triệu mua sách tiếng Anh về để bám bụi"*, *"Cách StudyShelf chọn combo sách cho bạn trong 3 giây"*.
   - Hợp tác với các bạn sinh viên đạt chứng chỉ IELTS 7.5+ / TOEIC 900+ chia sẻ tủ sách thực tế họ đã dùng.
3. **Cộng đồng học sinh, sinh viên (Community Marketing) — Tỷ trọng 25%:**
   - Tiếp cận các câu lạc bộ tiếng Anh tại các trường đại học (ĐHQG-HCM, UEH, UFM, Bách Khoa).
   - Tổ chức sự kiện online: *"Thử thách đo lường trình độ và nhận combo sách định hướng"*.

### 2.3.3. Chiến lược thu hút khách hàng mới (Customer Acquisition Strategy)
- **Chi phí thu hút khách hàng mục tiêu ($CAC$):** Duy trì ở mức **35.000 – 45.000 VNĐ/khách hàng** trong giai đoạn đầu thông qua kênh nội dung hữu cơ và truyền miệng.
- **Phễu chuyển đổi (Conversion Funnel):**
  $$\text{Lượt truy cập (100\%)} \xrightarrow{35\%} \text{Bắt đầu khảo sát} \xrightarrow{60\%} \text{Nhận đề xuất combo} \xrightarrow{18\%} \text{Thêm vào giỏ} \xrightarrow{50\%} \text{Đặt hàng thành công}$$
  $\implies$ Tỷ lệ chuyển đổi tổng thể mục tiêu từ người truy cập mới qua phễu đề xuất: **$1.89\%$** ($35\% \times 60\% \times 18\% \times 50\% = 1.89\%$). Trong quá trình vận hành mở rộng, khi bổ sung thêm lượng khách hàng cũ mua lại (retention) và lưu lượng tìm kiếm sách trực tiếp, tỷ lệ chuyển đổi trung bình toàn sàn hướng tới mốc **$3.5\%$** như trong bảng dự phóng P&L 12 tháng.

### 2.3.4. Chiến lược giữ chân khách hàng (Customer Retention Strategy)
- **Hồ sơ học tập thông minh:** Người dùng đăng nhập được lưu trữ các đầu sách đã mua để hệ thống loại trừ trong các lần gợi ý tiếp theo, tránh mua trùng lặp.
- **Lộ trình bước tiếp theo (Next Step Triggers):** Sau 45 ngày kể từ khi mua cuốn sách ở giai đoạn *Foundation*, hệ thống gửi thông báo đề xuất cuốn sách thực hành tương ứng ở giai đoạn *Practice*.
- **Chương trình tích điểm & Thẻ thành viên:** Giảm thêm 5% cho đơn hàng thứ 2 trở đi.

---

## 2.4. KẾ HOẠCH TRIỂN KHAI VÀ DỰ PHÓNG TÀI CHÍNH (DEVELOPMENT PLAN & FINANCIAL PROJECTIONS)

### 2.4.1. Lộ trình phát triển hệ thống (Development Timeline)

Dự án được phân bổ qua 4 giai đoạn cụ thể:

```mermaid
flowchart LR
    P1["Giai đoạn 1 (Tháng 1-3): Xây dựng MVP & Tủ sách"] --> P2["Giai đoạn 2 (Tháng 4-6): Tối ưu Combo & Thử nghiệm Pilot"]
    P2 --> P3["Giai đoạn 3 (Tháng 7-9): Mở rộng Marketing & Đối tác NXB"]
    P3 --> P4["Giai đoạn 4 (Tháng 10-12): Ứng dụng Di động & Quy mô hóa"]
```

1. **Giai đoạn 1 (Tháng 1 – Tháng 3): Phát triển nền tảng lõi (MVP)**
   - Xây dựng sàn thương mại điện tử: Danh mục 96 sách tiếng Anh chuẩn CEFR, giỏ hàng, đặt hàng atomic chống đặt trùng, thanh toán mô phỏng & COD.
   - Hoàn thành giải thuật tạo combo theo ràng buộc Kahn Topological Sort.
2. **Giai đoạn 2 (Tháng 4 – Tháng 6): Thử nghiệm thực địa & Tối ưu chuyển đổi**
   - Thử nghiệm trên nhóm 500 sinh viên tại khu vực Làng Đại học TP.HCM.
   - Tối ưu hóa UI/UX giỏ hàng, đo lường sự kiện hành vi và rút gọn form khảo sát.
3. **Giai đoạn 3 (Tháng 7 – Tháng 9): Tăng tốc kinh doanh & Mở rộng danh mục**
   - Đàm phán mức chiết khấu 35% với các nhà phân phối sách lớn.
   - Mở rộng thêm 50 đầu sách luyện thi TOEIC và tiếng Anh giao tiếp đi làm.
4. **Giai đoạn 4 (Tháng 10 – Tháng 12): Tự động hóa & Khẳng định vị thế**
   - Phát triển PWA (Progressive Web App) tối ưu trải nghiệm trên thiết bị di động.
   - Đạt mốc có lãi ròng ổn định hàng tháng.

---

### 2.4.2. Bảng dự phóng tài chính 12 tháng đầu hoạt động (P&L Projection)

*Đơn vị tính: Nghìn đồng (VNĐ)*

| Chỉ số tài chính | Q1 (Tháng 1-3) | Q2 (Tháng 4-6) | Q3 (Tháng 7-9) | Q4 (Tháng 10-12) | TỔNG NĂM 1 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Số lượng người dùng mới (Users)** | 2.500 | 6.800 | 14.500 | 25.000 | **48.800** |
| **Số đơn hàng hoàn tất (Orders)** | 280 | 650 | 1.450 | 2.600 | **4.980** |
| **Tỷ lệ chuyển đổi (Conversion Rate)** | 2.8% | 3.2% | 3.6% | 3.9% | **Bình quân 3.5%** |
| **Giá trị đơn trung bình (AOV)** | 330.000 | 350.000 | 365.000 | 375.000 | **366.295** *(Kế hoạch: 362.000)* |
| **1. Tổng doanh thu (Gross Revenue)** | **92.400** | **227.500** | **529.250** | **975.000** | **1.824.150** |
| **2. Giá vốn hàng bán (COGS - 68%)** | 62.832 | 154.700 | 359.890 | 663.000 | **1.240.422** |
| **LỢI NHUẬN GỘP (Gross Profit)** | **29.568** | **72.800** | **169.360** | **312.000** | **583.728** |
| *Biên lợi nhuận gộp (%)* | *32.0%* | *32.0%* | *32.0%* | *32.0%* | *32.0%* |
| **3. Chi phí biến đổi khác (Fulfillment, Cổng TT)** | 5.600 | 14.300 | 33.350 | 62.400 | **115.650** |
| **4. Chi phí cố định hoạt động (Fixed OPEX)** | 42.000 | 42.000 | 45.000 | 48.000 | **177.000** |
| **5. Chi phí Marketing & Khuyến mãi** | 12.000 | 22.000 | 40.000 | 65.000 | **139.000** |
| **TỔNG CHI PHÍ HOẠT ĐỘNG (Total OPEX)** | **59.600** | **78.300** | **118.350** | **175.400** | **431.650** |
| **LỢI NHUẬN RÒNG TRƯỚC THUẾ (Net Profit)** | **-30.032** | **-5.500** | **+51.010** | **+136.600** | **+152.078** |
| *Tỷ suất lợi nhuận ròng (%)* | *-32.5%* | *-2.4%* | *+9.6%* | *+14.0%* | **+8.3%** |

> **Nhận xét kết quả tài chính:**
> - Dự án chịu lỗ trong 5 tháng đầu do chi phí ban đầu và sản lượng chưa đạt điểm hòa vốn ($BEP = 165\text{ đơn/tháng}$).
> - **Điểm hòa vốn đạt được vào cuối Tháng 5 / đầu Tháng 6** khi lượng đơn hàng vượt mốc 180 đơn/tháng.
> - Kể từ Quý 3, nhờ hiệu ứng truyền miệng và tỷ lệ khách hàng mua lại (Retention), dự án bắt đầu sinh lợi nhuận ròng ổn định và kết thúc Năm 1 với lợi nhuận ròng đạt **152 triệu VNĐ**.

---

### 2.4.3. Bộ chỉ số đo lường hiệu quả (Key Performance Indicators - KPIs)

Hệ thống theo dõi và giám sát hiệu quả kinh doanh thông qua bảng chỉ số KPI rõ ràng:

| Nhóm KPI | Tên chỉ số cụ thể | Định nghĩa & Mục tiêu Năm 1 | Phương pháp thu thập & Đo lường |
| :--- | :--- | :--- | :--- |
| **Tăng trưởng & Khách hàng** | **MAU (Monthly Active Users)** | Đạt $\ge 8.000$ người dùng hoạt động/tháng ở Tháng 12 | Google Analytics 4 & Log server |
| | **CAC (Customer Acquisition Cost)** | Giữ ở mức $\le 45.000$ VNĐ/khách hàng | $\frac{\text{Tổng ngân sách Marketing}}{\text{Số khách hàng mới mua đơn đầu}}$ |
| **Hiệu quả Bán hàng** | **Conversion Rate (CR)** | Đạt $3.5\%$ (Lượt truy cập $\to$ Đơn hàng thành công) | Sự kiện đo lường `Recommendation_Event` trong DB |
| | **AOV (Average Order Value)** | Đạt $\ge 350.000$ VNĐ/đơn hàng | $\frac{\text{Tổng doanh thu}}{\text{Tổng số đơn hàng hoàn tất}}$ |
| **Sự gắn kết & Hài lòng** | **Retention Rate (CRR)** | Đạt $\ge 22\%$ khách hàng quay lại mua đơn thứ 2 | Phân tích Cohort theo `Buyer_ID` trong CSDL |
| | **Tỷ lệ hủy/đổi trả** | Duy trì $\le 2.5\%$ tổng số đơn | Theo dõi trạng thái đơn `cancelled` trong bảng `Order` |
| **Hiệu năng Hệ thống** | **Thời gian sinh combo** | $\le 300\text{ ms}$ cho bài toán tổ hợp 96 sách | Benchmark tự động `twenty-profiles.test.cjs` |
| | **Tỷ lệ trùng lặp đơn hàng** | $0\%$ (Bảo vệ tuyệt đối bằng Idempotency Key) | Kiểm thử concurrency MySQL `checkoutService.js` |

Toàn bộ các chỉ số trên đều được giám sát thời gian thực qua giao diện Dashboard Quản trị viên tại [AdminPage.jsx](file:///d:/StudyShelf-English/my-app/src/pages/AdminPage/AdminPage.jsx).

