# BÁO CÁO DỰ ÁN MÔN HỌC THƯƠNG MẠI ĐIỆN TỬ (CO3027)
# ĐỀ TÀI: NỀN TẢNG THƯƠNG MẠI ĐIỆN TỬ B2C BÁN SÁCH TỰ HỌC TIẾNG ANH THEO COMBO LỘ TRÌNH CÁ NHÂN HÓA — STUDYSHELF ENGLISH

---

**HỌC KỲ:** HK261 — **NĂM HỌC:** 2026 – 2027  
**GIẢNG VIÊN HƯỚNG DẪN:** Bộ môn Thương mại Điện tử / Hệ thống Thông tin  
**NHÓM THỰC HIỆN:** StudyShelf English  
- **Nguyễn Gia Bảo** (Trưởng nhóm — Kiến trúc Frontend & UI/UX Design)
- **Võ Đăng Khôi** (Thành viên — Kiến trúc Backend, Giao dịch An toàn & Mô hình Tài chính)
- **Nguyễn Thanh Phong** (Thành viên — Kỹ sư Giải thuật Đề xuất & Kiểm thử Thực nghiệm)

---

## MỤC LỤC TỔNG QUAN

- [PHẦN 1. GIỚI THIỆU DỰ ÁN VÀ LẬP KẾ HOẠCH (1.5 ĐIỂM)](#phần-1-giới-thiệu-dự-án-và-lập-kế-hoạch-15-điểm)
  - [1.1. Nhận diện dự án (Project Identification)](#11-nhận-diện-dự-án-project-identification)
  - [1.2. Bảng Mô hình Kinh doanh (Business Model Canvas)](#12-bảng-mô-hình-kinh-doanh-business-model-canvas)
- [PHẦN 2. KẾ HOẠCH PHÁT TRIỂN KINH DOANH VÀ TÀI CHÍNH (4.0 ĐIỂM)](#phần-2-kế-hoạch-phát-triển-kinh-doanh-và-tài-chính-40-điểm)
  - [2.1. Mô hình Doanh thu (Revenue Model)](#21-mô-hình-doanh-thu-revenue-model)
  - [2.2. Chiến lược Định giá và Phân tích Điểm hòa vốn (Pricing & BEP Analysis)](#22-chiến-lược-định-giá-và-phân-tích-điểm-hòa-vốn-pricing--bep-analysis)
  - [2.3. Chiến lược Tiếp thị và Bán hàng (Marketing Strategies)](#23-chiến-lược-tiếp-thị-và-bán-hàng-marketing-strategies)
  - [2.4. Kế hoạch Phát triển và Dự phóng Tài chính (Development Plan & Financial Projections)](#24-kế-hoạch-phát-triển-và-dự-phóng-tài-chính-development-plan--financial-projections)
- [PHẦN 3. THIẾT KẾ HỆ THỐNG VÀ GIAO DIỆN (1.5 ĐIỂM)](#phần-3-thiết-kế-hệ-thống-và-giao-diện-15-điểm)
  - [3.1. Thiết kế Giao diện Người dùng (UI/UX Design)](#31-thiết-kế-giao-diện-người-dùng-uiux-design)
  - [3.2. Các Nguyên tắc Thiết kế Trực quan (Visual Design Principles)](#32-các-nguyên-tắc-thiết-kế-trực-quan-visual-design-principles)
- [PHẦN 4. HIỆN THỰC VÀ TRIỂN KHAI HỆ THỐNG (2.0 ĐIỂM)](#phần-4-hiện-thực-và-triển-khai-hệ-thống-20-điểm)
  - [4.1. Hệ thống Triển khai và An toàn Giao dịch (System Deploy)](#41-hệ-thống-triển-khai-và-an-toàn-giao-dịch-system-deploy)
  - [4.2. Mã nguồn Demo và Hướng dẫn Cài đặt Sạch (Demo Source Code)](#42-mã-nguồn-demo-và-hướng-dẫn-cài-đặt-sạch-demo-source-code)
- [PHẦN 5. TÍNH NĂNG NÂNG CAO — THƯƠNG MẠI ĐIỆN TỬ 4.0 (1.0 ĐIỂM)](#phần-5-tính-năng-nâng-cao--thương-mại-điện-tử-40-10-điểm)
  - [5.1. Hệ thống Đề xuất Combo Cá nhân hóa (Personalized Learning Bundle Recommender)](#51-hệ-thống-đề-xuất-combo-cá-nhân-hóa-personalized-learning-bundle-recommender)
  - [5.2. Triết lý Thiết kế: Vì sao không dùng Machine Learning Hộp đen?](#52-triết-lý-thiết-kế-vì-sao-không-dùng-machine-learning-hộp-đen)
  - [5.3. Kiến trúc Giải thuật: Kahn Topological Sort & Heuristic 1-Opt](#53-kiến-trúc-giải-thuật-kahn-topological-sort--heuristic-1-opt)
  - [5.4. Kết quả Đánh giá Thực nghiệm (Benchmark 20 Hồ sơ)](#54-kết-quả-đánh-giá-thực-nghiệm-benchmark-20-hồ-sơ)
- [KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN](#kết-luận-và-hướng-phát-triển)

---

# PHẦN 1. GIỚI THIỆU DỰ ÁN VÀ LẬP KẾ HOẠCH (1.5 ĐIỂM)

## 1.1. Nhận diện dự án (Project Identification)

### A. Vấn đề thực tế và Động lực dự án (Problem Statement & Motivation)
Tại Việt Nam, tiếng Anh là điều kiện bắt buộc đối với chuẩn đầu ra đại học (TOEIC 500–650, IELTS 5.5–6.5) và là chìa khóa thăng tiến trong sự nghiệp. Hàng triệu sinh viên và người đi làm chọn con đường tự học qua sách giáo trình để tiết kiệm chi phí so với các khóa học đắt đỏ tại trung tâm (thường từ 5 – 20 triệu VNĐ). Tuy nhiên, họ liên tục gặp phải 4 rào cản nghiêm trọng:
1. **Quá tải thông tin (Information Overload):** Có hàng ngàn đầu sách tràn lan trên thị trường. Người học bối rối không biết cuốn nào đúng với trình độ xuất phát điểm của mình.
2. **Mua sách rời rạc, chắp vá:** Người học thường chỉ mua sách giải đề thi (Practice Tests) mà bỏ quên sách ngữ pháp (Grammar) hay từ vựng (Vocabulary) nền tảng, dẫn đến việc luyện đề không hiệu quả.
3. **Mù mờ về thứ tự học (No Logical Learning Path):** Đọc sách nâng cao trước khi hoàn thành sách tiên quyết dẫn đến chán nản và bỏ cuộc giữa chừng.
4. **Bội chi ngân sách:** Mua nhiều cuốn sách đắt tiền nhưng không phù hợp hoặc vượt quá khả năng tài chính của học sinh, sinh viên.

### B. Ý tưởng kinh doanh và Giải pháp đề xuất (Business Idea & Solution)
**StudyShelf English** là nền tảng thương mại điện tử chuyên biệt (**B2C Vertical E-commerce**) chuyên cung cấp tài liệu tự học tiếng Anh chuẩn quốc tế. Điểm cách tân cốt lõi của StudyShelf là tích hợp **Hệ chuyên gia Đề xuất Combo Sách theo Lộ trình Cá nhân hóa**:
- Người dùng chỉ mất 30 giây làm khảo sát: Mục tiêu, Trình độ CEFR hiện tại (A1–C1), Kỹ năng yếu, Ngân sách và Thời gian học hàng ngày.
- Hệ thống lập tức đóng gói một combo tối ưu từ 2 đến 4 cuốn sách bổ trợ nhau với thứ tự bước học rõ ràng.
- **Cam kết cứng 100%:** Giá tiền combo tuyệt đối không vượt ngân sách và thời lượng học không vượt quỹ thời gian của học viên.
- Minh bạch lý do gợi ý (Explainable AI) và cho phép người học đổi cuốn sách tương đương chỉ với 1 click.

### C. Phân tích Thị trường và Đối thủ cạnh tranh (Market & Competitor Analysis)
Thị trường bán lẻ sách tiếng Anh trực tuyến hiện nay được chia làm 3 nhóm đối thủ:
- **Các sàn TMĐT tổng hợp (Tiki, Shopee, Fahasa):** Danh mục khổng lồ nhưng bán sách rời rạc. Người dùng phải tự tìm kiếm, tự đánh giá trình độ và tự ghép sách. Không có sự bảo đảm về tính liên kết kiến thức.
- **Các trung tâm Anh ngữ:** Có lộ trình bài bản nhưng chi phí quá cao, giờ học cố định, không phù hợp với người bận rộn hoặc sinh viên eo hẹp tài chính.
- **Các hội đồng thi / NXB nước ngoài:** Chỉ bán giáo trình theo giá niêm yết quốc tế rất đắt, thiếu các bài tư vấn định hướng theo bối cảnh sinh viên Việt Nam.
$\implies$ **Khoảng trống thị trường của StudyShelf English:** Cung cấp trải nghiệm mua sách theo giải pháp trọn gói với mức giá sinh viên và lộ trình được định hướng khoa học.

### D. Phân tích SWOT

| Yếu tố | Nội dung phân tích chi tiết |
| :--- | :--- |
| **Điểm mạnh (S)** | • Thuật toán tô-pô Kahn bảo đảm thứ tự học khoa học ($O(V+E)$).<br>• Cam kết 100% không vượt ngân sách sinh viên.<br>• Quy trình mua hàng trọn gói (Khảo sát $\to$ Gợi ý $\to$ Giỏ hàng $\to$ Thanh toán) chỉ trong 3 bước.<br>• Kiến trúc thanh toán và giỏ hàng an toàn, chống đặt trùng lặp. |
| **Điểm yếu (W)** | • Nền tảng thương hiệu mới, cần thời gian gây dựng niềm tin.<br>• Quy mô danh mục sách ban đầu tập trung vào 32 đầu sách trọng điểm.<br>• Hiện tại hoạt động dưới dạng responsive web application, chưa có app native iOS/Android. |
| **Cơ hội (O)** | • Nhu cầu học tiếng Anh để tốt nghiệp và làm việc tại Việt Nam liên tục tăng cao.<br>• Xu hướng tự học tại nhà tiết kiệm chi phí sau giai đoạn biến động kinh tế.<br>• Khả năng ký hợp đồng đại lý chiết khấu cao (30–40%) từ các nhà xuất bản uy tín. |
| **Thách thức (T)** | • Cạnh tranh giảm giá và miễn phí vận chuyển từ các sàn TMĐT khổng lồ.<br>• Tình trạng sách in lậu, file PDF lậu vi phạm bản quyền trôi nổi trên mạng.<br>• Chi phí quảng cáo trực tuyến (Paid Ads) ngày càng đắt đỏ nếu thiếu chiến lược SEO bền vững. |

### E. Khách hàng mục tiêu (Target Customers)
1. **Sinh viên Đại học & Cao đẳng (18 – 23 tuổi):** Cần đạt chuẩn đầu ra TOEIC 500–650 hoặc IELTS 5.5–6.5; ngân sách tự học có hạn (300.000 – 500.000 VNĐ/đợt); muốn mua trọn bộ để yên tâm ôn luyện.
2. **Người đi làm trẻ (22 – 30 tuổi):** Cần nâng cao cấp tốc kỹ năng Speaking/Writing để phục vụ công việc; quỹ thời gian tự học ít (30–45 phút/ngày); sẵn sàng chi trả cho combo giải pháp tiết kiệm thời gian chọn sách.
3. **Người mất gốc tiếng Anh (A1 – A2):** Bị ngợp trước quá nhiều giáo trình, rất cần người chỉ rõ cuốn nào học trước, cuốn nào học sau.

### F. Phân tích tính khả thi (Feasibility Analysis)
- **Khả thi về Kỹ thuật (Technical Feasibility):** Hệ thống xây dựng trên React 18, Node.js và MySQL 8.0 — các công nghệ trưởng thành, có hiệu năng cao. Giải thuật Kahn Topological Sort và Heuristic 1-opt có độ phức tạp thời gian thấp ($< 20\text{ ms}$ trên CPU thông thường), đáp ứng tải hàng nghìn yêu cầu đồng thời.
- **Khả thi về Tài chính (Financial Feasibility):** Chi phí ban đầu chỉ khoảng 35 triệu VNĐ (chủ yếu là tiền nhập lô sách hạt giống ban đầu và tiền cọc điểm đóng gói). Điểm hòa vốn đạt được ở mức 165 đơn hàng/tháng (~5.5 đơn/ngày), hoàn toàn nằm trong tầm với của một startup ngách.

---

## 1.2. Bảng Mô hình Kinh doanh (Business Model Canvas)

Bảng 9 ô mô hình kinh doanh chuẩn chỉnh của StudyShelf English:

| 1. Đối tác chính (Key Partners) | 2. Hoạt động chính (Key Activities) | 3. Đề xuất Giá trị (Value Propositions) | 4. Quan hệ Khách hàng (Customer Relationships) | 5. Phân khúc Khách hàng (Customer Segments) |
| :--- | :--- | :--- | :--- | :--- |
| • Các nhà xuất bản uy tín (Cambridge, Oxford, Collins, Macmillan, NXB Tổng Hợp).<br>• Đơn vị vận chuyển (GHTK, Viettel Post).<br>• Các CLB Tiếng Anh và đại sứ sinh viên tại các trường ĐH. | • Tuyển chọn và thẩm định chất lượng sách.<br>• Vận hành thuật toán đề xuất combo lộ trình.<br>• Đóng gói và giao vận sách.<br>• Phát triển nội dung tự học hữu ích trên mạng xã hội. | • **Đúng trình độ:** Phân loại theo khung chuẩn CEFR quốc tế.<br>• **Đúng thứ tự:** Đảm bảo thứ tự kiến thức trước - sau bằng giải thuật đồ thị.<br>• **Giá niêm yết chuẩn & Hỗ trợ Coupon:** Mua combo theo giá niêm yết chuẩn, hỗ trợ áp dụng mã giảm giá và coupon riêng.<br>• **100% trong ngân sách:** Không bao giờ gợi ý vượt số tiền học viên có. | • Tự phục vụ thông minh (Automated Self-service qua khảo sát nhu cầu).<br>• Hồ sơ cá nhân lưu trữ lộ trình học.<br>• Chính sách đổi trả sách lỗi in trong 7 ngày.<br>• Hỗ trợ trực tuyến qua Fanpage/Email. | • Sinh viên đại học ôn thi chuẩn đầu ra (TOEIC / IELTS).<br>• Người đi làm cần nâng cao kỹ năng giao tiếp tiếng Anh.<br>• Người tự học mất gốc từ trình độ sơ cấp (A1-A2). |
| **6. Nguồn lực chính (Key Resources)** | | | **7. Kênh phân phối (Channels)** | |
| • Nền tảng web TMĐT StudyShelf responsive.<br>• Kho dữ liệu 32 đầu sách đã gắn siêu dữ liệu CEFR.<br>• Kho đóng gói lưu chuyển nội thành TP.HCM.<br>• Đội ngũ kỹ sư công nghệ và chuyên môn tiếng Anh. | | | • Website thương mại điện tử `StudyShelf.vn`.<br>• Kênh truyền thông: TikTok, Facebook Group tự học, YouTube Shorts.<br>• Kênh tiếp cận trực tiếp tại các trường đại học đối tác. | |
| **8. Cơ cấu chi phí (Cost Structure)** | | **9. Dòng doanh thu (Revenue Streams)** | | |
| • Giá vốn hàng bán (COGS chiếm 68% doanh thu).<br>• Định phí vận hành: 14 triệu VNĐ/tháng (Cloud hosting, kho bãi, nhân sự part-time).<br>• Chi phí vật tư bao bì đóng gói: 8.000 VNĐ/đơn.<br>• Chi phí tiếp thị và thu hút khách hàng (CAC $\le$ 45.000 VNĐ). | | • **Doanh thu bán lẻ sách in:** Biên lợi nhuận gộp 28%.<br>• **Doanh thu bán combo lộ trình:** AOV 350.000 – 520.000 VNĐ, biên lợi nhuận gộp 22%.<br>• **Phụ thu dịch vụ giao hàng:** Cước tiêu chuẩn 25k, cước hỏa tốc 40k. | | |

---

# PHẦN 2. KẾ HOẠCH PHÁT TRIỂN KINH DOANH VÀ TÀI CHÍNH (4.0 ĐIỂM)

## 2.1. Mô hình Doanh thu (Revenue Model)
StudyShelf tạo dòng tiền qua 3 nhánh:
1. **Bán lẻ sách in:** Hưởng chiết khấu đại lý 30–35% từ nhà xuất bản. Phục vụ khách hàng mua bổ sung từng cuốn lẻ.
2. **Bán trọn bộ combo học tập (Nguồn thu cốt lõi):** Bán theo giá niêm yết chuẩn, kết hợp tặng voucher/coupon ưu đãi riêng cho đơn combo; nâng giá trị đơn hàng trung bình (AOV) lên 366.295 VNĐ (giả định cơ sở ban đầu 362.000 VNĐ). Giảm 40% chi phí đóng gói trên mỗi đầu sách.
3. **Phí dịch vụ vận chuyển:** Đơn giá 25.000 VNĐ (tiêu chuẩn) hoặc 40.000 VNĐ (hỏa tốc), miễn phí vận chuyển cho đơn từ 400.000 VNĐ trở lên để kích thích mua combo lớn.

## 2.2. Chiến lược Định giá và Phân tích Điểm hòa vốn (Pricing & BEP Analysis)

### A. Chiến lược định giá
- **Định giá gói (Bundling Pricing):** Gom từ 2–4 cuốn sách có liên kết logic theo giá niêm yết chuẩn của từng sách, hỗ trợ nhập mã giảm giá (coupon) riêng biệt khi thanh toán.
- **Định giá thâm nhập (Penetration Pricing):** Giảm giá sâu các cuốn sách luyện đề Cambridge IELTS / ETS TOEIC mới nhất với biên lãi mỏng 15% để thu hút tập khách hàng đầu tiên.
- **Định giá theo ngưỡng ngân sách người học:** Thuật toán cam kết tìm combo sách tối ưu có tổng giá trị nhỏ hơn hoặc bằng ngân sách do người học cung cấp.

### B. Cơ cấu chi phí chi tiết
- **Định phí hàng tháng ($FC$):** **14.000.000 VNĐ/tháng** (Bao gồm: Cloud Hosting Vercel/Render 1.25tr, Domain/SSL 250k, Kho đóng gói 4tr, Nhân sự vận hành part-time 4.5tr, Phần mềm SaaS 1tr, Marketing cố định 3tr).
- **Biến phí trên mỗi đơn hàng ($VC$):** **265.000 VNĐ/đơn** tính trên giá trị đơn trung bình $P = 350.000\text{ VNĐ}$ (Bao gồm: Giá vốn sách COGS 68% = 238k, Vật tư hộp carton & bọc xốp 8k, Phí cổng thanh toán 5.25k, Trợ giá cước 6.75k, Dự phòng hoàn hàng 7k).

### C. Công thức và Kết quả tính Điểm hòa vốn (Break-even Point)
- **Lợi nhuận đóng góp trên mỗi đơn hàng ($CM$):**
  $$CM = P - VC = 350.000 - 265.000 = 85.000\text{ VNĐ/đơn}$$
- **Tỷ lệ lợi nhuận đóng góp ($CMR$):**
  $$CMR = \frac{CM}{P} = \frac{85.000}{350.000} \approx 24.286\%$$
- **Điểm hòa vốn theo số lượng đơn hàng ($BEP_{\text{orders}}$):**
  $$BEP_{\text{orders}} = \frac{FC}{CM} = \frac{14.000.000}{85.000} \approx 164.7 \implies \mathbf{165\text{ đơn hàng/tháng}}$$
  *(Tương đương khoảng **5.5 đơn hàng/ngày**)*
- **Điểm hòa vốn theo doanh thu ($BEP_{\text{revenue}}$):**
  $$BEP_{\text{revenue}} = \frac{FC}{CMR} = \frac{14.000.000}{0.24286} \approx \mathbf{57.645.000\text{ VNĐ/tháng}}$$
*(Lưu ý phân định 2 kịch bản: Kịch bản khởi điểm tinh gọn BMC hướng tới $BEP \approx 40 - 55\text{ combo/tháng}$ với định phí $3.5 - 5.0\text{ triệu VNĐ/tháng}$; Kịch bản mở rộng 12 tháng tại đây chuẩn hóa định phí $14\text{ triệu VNĐ/tháng}$ với $BEP = 165\text{ đơn/tháng}$)*.

## 2.3. Chiến lược Tiếp thị và Bán hàng (Marketing Strategies)
- **Định vị:** Chuyên sâu vào giải pháp combo tự học cá nhân hóa theo chuẩn CEFR, không bán sách dàn trải.
- **Kênh triển khai:**
  - *SEO & Inbound (40%):* Cụm bài viết cẩm nang tự học và tra cứu lộ trình.
  - *TikTok & Reels (35%):* Video ngắn giải quyết tình huống mua sách sai trình độ.
  - *Campus Ambassador (25%):* Kết nối các CLB Anh văn tại các trường đại học lớn.
- **Thu hút khách hàng mới:** $CAC \le 45.000\text{ VNĐ/khách hàng}$, phễu chuyển đổi từ khách mới đạt $1.89\%$ ($35\% \times 60\% \times 18\% \times 50\%$), trung bình toàn sàn đạt $3.5\%$ nhờ khách hàng quay lại.
- **Giữ chân khách hàng:** Lưu hồ sơ sách đã học để tránh mua trùng; gửi email gợi ý giai đoạn tiếp theo sau 45 ngày; giảm 5% cho đơn hàng tiếp theo.

## 2.4. Kế hoạch Phát triển và Dự phóng Tài chính (Development Plan & Financial Projections)
- **Lộ trình:**
  - Q1: Hoàn thiện MVP, vận hành thử nghiệm trên 500 sinh viên Làng Đại học.
  - Q2: Đạt điểm hòa vốn (vượt 165 đơn/tháng), tối ưu hóa luồng thanh toán.
  - Q3: Ký hợp đồng chiết khấu 35% từ nhà phát hành, mở rộng thêm 50 đầu sách TOEIC theo lộ trình.
  - Q4: Tự động hóa vận hành, mở rộng quy mô toàn quốc.
- **Bảng dự phóng tài chính Năm 1:**
  - Tổng số người dùng mới: **48.800 người**.
  - Tổng số đơn hàng thành công: **4.980 đơn**.
  - **Tổng doanh thu Năm 1:** **1.824.150.000 VNĐ** (~1.82 tỷ VNĐ, tổng 4 quý: $92.400 + 227.500 + 529.250 + 975.000$).
  - **Lợi nhuận gộp:** **583.728.000 VNĐ** (Biên lợi nhuận gộp 32%, tổng 4 quý: $29.568 + 72.800 + 169.360 + 312.000$).
  - **Lợi nhuận ròng trước thuế:** **+152.078.000 VNĐ** (Tỷ suất lợi nhuận ròng chuẩn hóa 8.3% theo $152.078 / 1.824.150$).
- **Chỉ số KPI chính:** MAU $\ge 8.000$ vào tháng 12; Conversion Rate 3.5%; AOV 366.295 VNĐ (Kế hoạch cơ sở: 362.000 VNĐ); Retention Rate 22%; Idempotency lỗi trùng đơn 0%.

---

# PHẦN 3. THIẾT KẾ HỆ THỐNG VÀ GIAO DIỆN (1.5 ĐIỂM)

## 3.1. Thiết kế Giao diện Người dùng (UI/UX Design)
Hệ thống thiết kế responsive hoàn chỉnh trên cả Desktop và Mobile cho 5 trang cốt lõi:
1. **Trang chủ (Homepage):** Bố cục hiện đại, làm nổi bật thông điệp giải quyết nỗi đau tự học, thanh tìm kiếm thông minh và nút kêu gọi hành động (CTA) *"Nhận đề xuất combo theo mục tiêu"*.
2. **Trang danh mục sách (Product Listing):** Hiển thị lưới sách 32 cuốn kèm bộ lọc đa tiêu chí (CEFR, Kỹ năng, Giá, Tác giả), thanh chuyển trang và giữ trạng thái lọc trên URL params.
3. **Trang chi tiết sách (Product Details):** Trình bày chi tiết mục tiêu, trình độ CEFR tương thích, thời lượng học ước tính, số lượng tồn kho và các nút chức năng *Thêm vào giỏ*, *Tạo combo cùng sách này*.
4. **Trang giỏ hàng (Shopping Cart):** Hiển thị rõ danh sách sách mua lẻ và các cuốn thuộc combo có gắn nhãn *"Từ combo đã lưu"*, cập nhật số lượng trực tiếp và tính lại tổng tiền phía server.
5. **Trang thanh toán (Checkout Process):** Form điền địa chỉ giao hàng, lựa chọn 2 phương thức vận chuyển có báo phí rõ ràng, ô nhập mã giảm giá và tùy chọn thanh toán COD hoặc Chuyển khoản mô phỏng.

## 3.2. Các Nguyên tắc Thiết kế Trực quan (Visual Design Principles)
- **Bố cục & Điều hướng:** Thiết kế lưới 12 cột, thanh điều hướng Header cố định, đường dẫn Breadcrumb rõ ràng tại trang chi tiết giúp người dùng không bao giờ bị lạc lối.
- **Màu sắc:** Sử dụng bảng màu ấm cúng (nền giấy nhạt `#FDFBF7`, màu xanh tri thức `#1A365D`, màu cam đất điểm nhấn `#DD6B20`), đảm bảo tỷ lệ tương phản chữ/nền tối thiểu 4.5:1 đạt chuẩn WCAG 2.1 AA.
- **Typography:** Kết hợp font có chân (Serif) sang trọng cho tiêu đề tạo cảm giác nhà sách hàn lâm và font không chân (Inter/Sans-serif) cho văn bản nội dung, thông số kỹ thuật và giá tiền để dễ đọc.
- **Khả năng sử dụng (Usability):** Nút bấm có trạng thái loading/disabled khi đang xử lý để ngăn bấm lặp; thông báo lỗi bằng tiếng Việt rõ ràng, dễ hiểu.
- **Khả năng tiếp cận (Accessibility - a11y):** Các trường nhập liệu đều có `label` gắn liền, hỗ trợ điều hướng hoàn toàn bằng bàn phím (Tab/Enter), các hình ảnh sách đều có thuộc tính `alt` mô tả đầy đủ.

---

# PHẦN 4. HIỆN THỰC VÀ TRIỂN KHAI HỆ THỐNG (2.0 ĐIỂM)

## 4.1. Hệ thống Triển khai và An toàn Giao dịch (System Deploy)
- **6 Phân hệ TMĐT hoàn chỉnh:** Quản lý sản phẩm, Giỏ hàng đồng bộ MySQL, Đặt hàng nguyên tử (Atomic Checkout), Thanh toán (COD & Simulated), Quản lý đơn hàng (Hoàn tồn kho tự động khi hủy), và Giao hàng (Tiêu chuẩn & Hỏa tốc).
- **Framework vs Custom Code:**
  - *Framework:* React 18 (SPA), Express.js (REST API), MySQL 8.0 (InnoDB).
  - *Mã tự phát triển:* Thuật toán sắp xếp đồ thị Kahn, giải thuật tối ưu tổ hợp 1-opt, dịch vụ báo giá độc lập Server-authoritative Quote, State machine đơn hàng và khóa chống đặt trùng Idempotency Key.
- **Bảo mật giao dịch:** Băm mật khẩu Bcrypt, xác thực JWT phân quyền Admin/Buyer, 100% Prepared Statements chống SQL Injection, bọc toàn bộ quy trình checkout trong MySQL Transaction với lệnh khóa dòng `SELECT ... FOR UPDATE` chống race condition.
- **Kế hoạch Hosting:** Frontend trên Vercel Edge CDN, Backend API trên Render Web Service, CSDL trên Managed MySQL Cloud với chi phí khoảng 1.25 triệu VNĐ/tháng.

## 4.2. Mã nguồn Demo và Hướng dẫn Cài đặt Sạch (Demo Source Code)
- **Cấu trúc mã nguồn:** Tổ chức rõ ràng thành `Back-end/` (Node.js/Express/Tests), `my-app/` (React/Redux/Antd), `docs/` (Tài liệu, API contract, báo cáo).
- **Cài đặt sạch bằng Docker Compose (Khuyên dùng):**
  ```bash
  # 1. Clone mã nguồn
  git clone https://github.com/giabao182/StudyShelf-English.git
  cd StudyShelf-English

  # 2. Cấu hình biến môi trường và tạo khóa bí mật JWT hợp lệ (bắt buộc trước khi dựng container)
  cp Back-end/.env.docker.example Back-end/.env
  # Gán khóa bí mật JWT_SECRET hợp lệ vào Back-end/.env (sinh ngẫu nhiên 32-byte bằng crypto):
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

  # 3. Khởi chạy toàn bộ hệ thống (bắt buộc cờ --profile app để khởi động đồng thời database, backend và frontend)
  docker compose --profile app up --build -d --wait
  ```
- **Quy trình Migration & Khởi tạo Taxonomy chuẩn:**
  - Volume mới có 34 sách kế thừa từ `Back-end/BookHubVN.sql`. Service `migrate` áp schema/taxonomy 000–042.
  - Service `seed` bổ sung catalog 32 edition tiếng Anh, metadata và hai lộ trình mẫu trước khi backend chạy. Seed giữ nguyên ISBN/template đã tồn tại, không reset giá/kho hoặc đơn hàng; tổng sách phụ thuộc dữ liệu cũ, không phải 96.
  - Seed và migration là hai bước riêng. Xem [hướng dẫn cài đặt](../../deployment/install.md); không dùng công cụ fixture overwrite để khởi tạo ứng dụng.
- **Tài khoản kiểm thử nghiệp vụ:**
  - Khách hàng (Buyer): `hanh_h` / `Demo@123456`
  - Quản trị viên (SuperAdmin): `alice_n` / `Demo@123456`

---

# PHẦN 5. TÍNH NĂNG NÂNG CAO — THƯƠNG MẠI ĐIỆN TỬ 4.0 (1.0 ĐIỂM)

## 5.1. Hệ thống Đề xuất Combo Cá nhân hóa (Personalized Learning Bundle Recommender)
Điểm nhấn hiện đại của StudyShelf là biến sàn TMĐT bán sách thành một **Hệ thống tư vấn học tập thông minh**:
- Người học không cần biết trước mã sách. Chỉ cần khai báo trình độ và mục tiêu, hệ thống tự động tìm và ghép nối các đầu sách bổ trợ nhau thành một combo hoàn chỉnh.
- Mỗi cuốn sách trong combo đều có nhãn lý do minh bạch (ví dụ: *"Được chọn vì bổ trợ từ vựng B1 và là điều kiện tiên quyết cho cuốn luyện đề ở Bước 2"*).
- Cho phép người học bấm nút *"Đổi sách khác"* để thay thế cuốn sách tương đương cùng kỹ năng mà không làm phá vỡ tính hợp lệ của lộ trình.

## 5.2. Triết lý Thiết kế: Vì sao không dùng Machine Learning Hộp đen?
Nhóm chủ động chọn mô hình **Hệ chuyên gia dựa trên luật (Rule-based Expert System) kết hợp Giải thuật Đồ thị** thay vì các mô hình Deep Learning hay Collaborative Filtering vì 4 lý do sống còn:
1. **Tránh vấn đề Khởi đầu Lạnh (Cold-Start Problem):** Sàn mới thành lập chưa có hàng triệu dữ liệu hành vi lịch sử để huấn luyện mô hình học máy.
2. **Cam kết 100% Ràng buộc Cứng:** Sinh viên có ngân sách chính xác (ví dụ 450.000 VNĐ). Mô hình xác suất ML không thể cam kết tuyệt đối giá combo không vượt ngưỡng, trong khi giải thuật tất định bảo đảm toán học 100%.
3. **Tính minh bạch và Giải thích được (Explainable AI - XAI):** Người học có quyền biết tại sao họ phải mua cuốn sách này.
4. **Loại trừ ảo giác (Hallucination):** Không lo lắng về việc AI tự bịa đặt đầu sách hoặc sinh ra thứ tự học phi lý.

## 5.3. Kiến trúc Giải thuật: Kahn Topological Sort & Heuristic 1-Opt
Quy trình 4 giai đoạn khép kín:
1. **Lọc ứng viên:** Loại trừ sách ẩn, hết hàng hoặc nằm ngoài dải trình độ CEFR.
2. **Chấm điểm đa tiêu chí chuẩn:**
   $$\text{Score}(b) = 100 \times (0.35T + 0.25L + 0.20K + 0.10R + 0.10B)$$
   *(Trong đó $T$: Target match, $L$: Level compatibility, $K$: Skills coverage, $R$: Stage Match FOUNDATION/CORE/EXAM_PRACTICE, $B$: Budget efficiency. Hệ số 100 chuẩn hóa thang điểm về 0..100. Lưu ý mục tiêu TOEIC hiện là tính năng mở rộng theo lộ trình Roadmap)*.
3. **Đóng bao tiên quyết & Sắp xếp Tô-pô Kahn (DAG Topological Sort):**
   - Xây dựng đồ thị có hướng không chu trình (DAG) biểu diễn quan hệ kiến thức tiên quyết.
   - Thuật toán Kahn sắp xếp thứ tự các bước học sao cho sách kiến thức nền tảng luôn xuất hiện trước sách thực hành/luyện đề, phát hiện sớm chu trình phụ thuộc.
4. **Tối ưu tổ hợp thông minh:**
   - Ngưỡng $K \le 15$: Duyệt vét cạn các tập con từ 1 đến 6 cuốn sách tối ưu nhằm tìm combo tốt nhất trước khi kiểm tra đóng bao tiên quyết.
   - Ngưỡng $K > 15$: Kích hoạt Heuristic 1-Opt Local Swap nhằm cân bằng chất lượng lời giải và tài nguyên tính toán.

## 5.4. Kết quả Đánh giá Thực nghiệm (Benchmark 20 Hồ sơ)
Bộ kiểm thử tự động tại [twenty-profiles.test.cjs](file:///d:/StudyShelf-English/Back-end/tests/recommendation/twenty-profiles.test.cjs) kiểm tra 20 hồ sơ người học đa dạng (**21 / 21 tests PASS 100%**):
- **100% hồ sơ** đều tuân thủ nghiêm ngặt ràng buộc ngân sách và thời gian học.
- **0 trường hợp** xảy ra chu trình tiên quyết hoặc đảo ngược thứ tự học.
- **Thời gian xử lý trung bình đo đạc thực tế:** **$\sim 210\text{ ms}$** (nhánh Heuristic P17 xử lý trong **$678\text{ ms}$**), đảm bảo tuyệt đối chuẩn SLA thời gian thực $< 2.000\text{ ms}$.

---

# KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Dự án **StudyShelf English** đã hoàn thành xuất sắc toàn bộ các mục tiêu đặt ra cho đồ án môn học Thương mại điện tử (CO3027):
1. Thiết kế và hiện thực một hệ thống B2C TMĐT hoàn chỉnh, an toàn giao dịch, sẵn sàng triển khai thực tế.
2. Tuân thủ đầy đủ các quy định về thương mại điện tử Việt Nam về thông tin hàng hóa, bảo vệ quyền lợi người tiêu dùng và bảo mật dữ liệu.
3. Tích hợp thành công tính năng đột phá E-commerce 4.0 giải quyết trọn vẹn bài toán thực tế của người tự học tiếng Anh.

**Hướng phát triển tiếp theo:**
- Mở rộng danh mục lên 300 đầu sách bao gồm tiếng Anh chuyên ngành (Công nghệ thông tin, Kinh tế, Y khoa).
- Đóng gói ứng dụng di động đa nền tảng (React Native / Flutter) với tính năng nhắc nhở lộ trình học tập hàng ngày.
- Tích hợp thêm các cổng thanh toán thực tế phổ biến tại Việt Nam (MoMo, ZaloPay, VNPay).

