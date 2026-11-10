# CHƯƠNG 1: GIỚI THIỆU DỰ ÁN, SWOT, BUSINESS MODEL CANVAS VÀ TÍNH KHẢ THI (R03)

> **Mã công việc:** R03  
> **Người thực hiện:** Phong (AI & Systems Engineer)  
> **Người rà soát:** Bảo (Project Lead), Khôi (Backend & Finance Lead)  
> **Phạm vi bài tập lớn:** Học phần Thương mại điện tử (CO3027) — Học kỳ 261  
> **Mô hình kinh doanh:** B2C (Business-to-Consumer)  

---

## 1. TỔNG QUAN DỰ ÁN VÀ ĐỀ XUẤT GIÁ TRỊ

### 1.1. Bối cảnh và Vấn đề thực tế của khách hàng
Trong kỷ nguyên số, nhu cầu học tiếng Anh để phục vụ học tập, tốt nghiệp đại học và tìm kiếm việc làm tại Việt Nam là rất lớn. Tuy nhiên, khi tự học qua sách giáo trình và tài liệu in ấn, người học thường xuyên đối mặt với 4 rào cản chính:
1. **Quá tải thông tin (Information Overload):** Có hàng ngàn đầu sách tiếng Anh từ nhiều nhà xuất bản (Cambridge, Oxford, Collins,...), khiến người mới bắt đầu không biết nên chọn sách nào phù hợp với trình độ hiện tại.
2. **Thiếu hụt kỹ năng do mua rời rạc:** Nhiều người tự học chỉ mua sách giải đề thi (Practice Tests) mà thiếu sách củng cố ngữ pháp (Grammar) hoặc từ vựng (Vocabulary) nền tảng, dẫn đến việc luyện đề không hiệu quả.
3. **Mù mờ về thứ tự học (No Clear Learning Path):** Không rõ cuốn nào cần học trước, cuốn nào học sau, dẫn đến việc đọc tài liệu nâng cao trước khi nắm vững kiến thức cốt lõi.
4. **Bội chi ngân sách:** Mua các cuốn sách đắt tiền nhưng không phù hợp hoặc vượt quá khả năng tài chính của học sinh, sinh viên.

### 1.2. Giải pháp StudyShelf English
**StudyShelf English** là nền tảng thương mại điện tử chuyên biệt (Vertical E-commerce) theo mô hình **B2C**, chuyên cung cấp giáo trình và tài liệu tiếng Anh chuẩn quốc tế. Điểm cách tân của StudyShelf là tích hợp **Hệ thống tư vấn đề xuất combo sách học tập cá nhân hóa (Personalized Learning Bundle Recommender)**:
- Người học chỉ cần khai báo: Mục tiêu (IELTS, TOEIC, General English), Trình độ hiện tại (CEFR A1 đến C1), Kỹ năng muốn cải thiện, Ngân sách tối đa và Thời gian học hàng ngày.
- Hệ thống tự động tính toán, tạo ra combo sách từ 1 đến 6 cuốn, có **thứ tự bước học cụ thể** được bảo đảm bằng thuật toán tô-pô đồ thị Kahn.
- Mỗi cuốn sách đều có **lời giải thích minh bạch (Explainable Recommendation)** về lý do vì sao được chọn.
- Người dùng có toàn quyền xem chi tiết lộ trình, đổi cuốn sách tương đương (Alternative Substitution) và thêm toàn bộ combo vào giỏ hàng chỉ với 1 cú nhấp chuột.

---

## 2. PHÂN TÍCH KHÁCH HÀNG MỤC TIÊU VÀ ĐIỂM KHÁC BIỆT CỐT LÕI

### 2.1. Phân khúc khách hàng mục tiêu (Target Customer)
- **Sinh viên đại học & Cao đẳng (18 - 23 tuổi):** Cần đạt chuẩn đầu ra tiếng Anh (TOEIC 500-650, IELTS 5.5-6.5); có ngân sách tự học có hạn (khoảng 300.000đ – 600.000đ/kỳ); thích sự tiện lợi, rõ ràng.
- **Người đi làm (22 - 30 tuổi):** Cần cải thiện nhanh kỹ năng giao tiếp (Speaking/Listening) hoặc thi chứng chỉ để thăng tiến; quỹ thời gian học trong ngày ít (30 - 45 phút/ngày); sẵn sàng chi trả cho combo giải pháp tiết kiệm thời gian tìm kiếm.
- **Người mới bắt đầu tự học (A1 - A2):** Thiếu phương pháp học, rất cần lộ trình từng bước được chỉ dẫn cụ thể.

### 2.2. Điểm khác biệt so với các đối thủ trên thị trường
- **So với các nhà sách trực tuyến tổng hợp (FAHASA, Tiki):** Các nền tảng này bán sách rời rạc theo danh mục chung chung, người mua phải tự tìm kiếm từng cuốn. StudyShelf bán **giải pháp trọn gói theo mục tiêu học tập**, tự động kết nối các đầu sách bổ trợ cho nhau.
- **So với việc tư vấn tại trung tâm Anh ngữ:** Tiết kiệm hàng triệu đồng học phí; người học hoàn toàn chủ động thời gian tự học theo tốc độ cá nhân.
- **Tính minh bạch:** Không dùng các thuật toán hộp đen khó hiểu, StudyShelf cam kết 100% không vượt ngân sách đề ra và giải thích rõ từng gợi ý.

---

## 3. PHÂN TÍCH SWOT (STRENGTHS - WEAKNESSES - OPPORTUNITIES - THREATS)

| Yếu tố | Nội dung phân tích chi tiết |
| :--- | :--- |
| **Điểm mạnh (Strengths)** | - **Thuật toán chuyên biệt:** Đóng tiên quyết và sắp xếp thứ tự học chuẩn khoa học ($O(V+E)$).<br>- **Kiểm soát ràng buộc cứng:** Đảm bảo 100% ngân sách và thời gian không bị vượt ngưỡng.<br>- **Trải nghiệm mua hàng liền mạch:** Luồng từ khảo sát $\to$ sinh combo $\to$ giỏ hàng $\to$ thanh toán chỉ trong vài bước.<br>- **Kiến trúc module hóa:** Dễ dàng bảo trì và mở rộng danh mục tài liệu. |
| **Điểm yếu (Weaknesses)** | - **Quy mô danh mục ban đầu còn khiêm tốn:** Tập trung vào các bộ giáo trình chuẩn Cambridge, Oxford, Collins; chưa bao phủ toàn bộ sách ngoại văn trên thị trường.<br>- **Nhận diện thương hiệu mới:** Là dự án khởi tạo, cần thời gian để xây dựng niềm tin nơi cộng đồng tự học.<br>- **Chưa có ứng dụng di động native:** Hiện tại hoạt động dưới dạng responsive web application. |
| **Cơ hội (Opportunities)** | - **Nhu cầu chứng chỉ tiếng Anh ngày càng tăng:** Quy định chuẩn đầu ra đại học và tuyển dụng doanh nghiệp tạo ra dung lượng thị trường ổn định.<br>- **Xu hướng tự học có định hướng:** Người học ngày càng thông thái, muốn tự chủ tài chính thay vì chi trả các khóa học trung tâm đắt đỏ.<br>- **Hợp tác phân phối với các nhà xuất bản:** Cơ hội nhận chiết khấu thương mại tốt khi mua số lượng lớn hoặc phân phối tài liệu số. |
| **Thách thức (Threats)** | - **Cạnh tranh giá từ các sàn TMĐT lớn:** Tiki, Shopee thường xuyên áp dụng mã giảm giá và miễn phí vận chuyển sâu.<br>- **Tình trạng sách lậu, sách photo giá rẻ:** Các bản PDF trôi nổi và sách in lậu vi phạm bản quyền gây áp lực lên giá bán sách chính hãng.<br>- **Chi phí thu hút khách hàng (CAC):** Chi phí quảng cáo digital marketing ngày càng đắt đỏ nếu không có chiến lược nội dung hữu cơ tốt. |

---

## 4. BUSINESS MODEL CANVAS (9 Ô ĐẦY ĐỦ)

Bảng mô hình kinh doanh tổng thể của StudyShelf English được thiết kế hài hòa, bảo đảm sự gắn kết chặt chẽ giữa các thành phần cốt lõi:

```mermaid
flowchart TD
    subgraph Infrastructure ["Hạ tầng & Vận hành"]
        KP["Key Partners<br>- NXB & Nhà phát hành sách<br>- Đơn vị vận chuyển (GHN/GHTK)<br>- Cổng thanh toán"]
        KA["Key Activities<br>- Chuẩn hóa metadata sách<br>- Tối ưu thuật toán đề xuất<br>- Vận hành kho & đóng gói"]
        KR["Key Resources<br>- Thuật toán DAG/Kahn<br>- Kho tri thức taxonomy<br>- Đội ngũ kỹ thuật & kho"]
    end

    subgraph Offering ["Đề xuất Giá trị"]
        VP["Value Propositions<br>- Combo sách lộ trình chuẩn<br>- Giải thích lý do minh bạch<br>- Tiết kiệm ngân sách & thời gian"]
    end

    subgraph Customers ["Khách hàng & Kênh tiếp cận"]
        CR["Customer Relationships<br>- Hỗ trợ tư vấn trực tuyến<br>- Theo dõi tiến độ học tập<br>- Đổi trả linh hoạt"]
        CH["Channels<br>- Website StudyShelf<br>- SEO / Content tự học<br>- Cộng đồng học IELTS/TOEIC"]
        CS["Customer Segments<br>- Sinh viên cần chuẩn đầu ra<br>- Người đi làm cần giao tiếp<br>- Người mới bắt đầu tự học"]
    end

    subgraph Finances ["Tài chính"]
        CSt["Cost Structure<br>- Giá vốn hàng bán (COGS)<br>- Chi phí vận hành máy chủ<br>- Chi phí đóng gói & giao hàng"]
        RS["Revenue Streams<br>- Doanh thu bán sách đơn lẻ<br>- Doanh thu bán combo lộ trình<br>- Phí dịch vụ giá trị gia tăng"]
    end

    KP --> KA
    KA --> VP
    KR --> VP
    VP --> CR
    VP --> CH
    CR --> CS
    CH --> CS
    KA --> CSt
    KR --> CSt
    CS --> RS
```

### Chi tiết 9 ô Business Model Canvas:

1. **Phân khúc khách hàng (Customer Segments):**
   - Sinh viên đại học đang ôn luyện chuẩn đầu ra chứng chỉ (IELTS 5.0-6.5, TOEIC 500-750).
   - Người đi làm bận rộn cần sách tự học thực chiến theo quỹ thời gian hẹp.
   - Người tự học mất gốc cần tài liệu ngữ pháp và từ vựng từ cơ bản đến nâng cao.

2. **Đề xuất giá trị (Value Propositions):**
   - Hệ thống mang lại một trải nghiệm tự học tuyệt hảo với **fabulous** learning experience: Người học không còn phải băn khoăn tự lựa chọn sách mà nhận ngay combo trọn gói được cá nhân hóa chính xác theo năng lực.
   - Minh bạch lý do: Từng đầu sách trong combo được giải thích cặn kẽ dựa trên taxonomy học tập.
   - An tâm tài chính: Cam kết không bao giờ vượt ngân sách tối đa của khách hàng.

3. **Kênh tiếp cận (Channels):**
   - Kênh bán hàng trực tiếp: Nền tảng thương mại điện tử web responsive StudyShelf English.
   - Kênh truyền thông hữu cơ: Bài viết phân tích lộ trình học, cẩm nang chọn sách và dịch vụ **fabulous** customer engagement trên các hội nhóm sinh viên, fanpage tự học ngoại ngữ.
   - Kênh tiếp thị tìm kiếm (SEO): Đưa các từ khóa về sách học IELTS/TOEIC và review sách chuẩn lên top tìm kiếm.

4. **Quan hệ khách hàng (Customer Relationships):**
   - Trải nghiệm chăm sóc khách hàng chu đáo theo tiêu chuẩn **fabulous** customer service: Cho phép người dùng tự do hoán đổi sách trong combo (Alternative Substitution) trước khi quyết định mua.
   - Lưu trữ lịch sử học tập, danh sách yêu thích (Wishlist) và hồ sơ cá nhân để gợi ý các bước tiếp theo sau khi hoàn thành tài liệu.
   - Chính sách đổi trả sách lỗi in ấn hoặc nhầm lẫn minh bạch, nhanh chóng trong vòng 7 ngày.

5. **Dòng doanh thu (Revenue Streams):**
   - Nguồn thu chính: Doanh thu bán sách giấy chính hãng từ các đơn hàng combo lộ trình và sách bán lẻ.
   - Dòng tiền tăng trưởng ổn định thông qua chính sách định giá hấp dẫn với **fabulous** bundle pricing: Khách hàng mua theo combo được ưu đãi giá tốt hơn so với mua từng cuốn riêng lẻ, giúp tăng giá trị trung bình trên mỗi đơn hàng (AOV).
   - Dự thu tương lai: Bán kèm các tài liệu bổ trợ kỹ thuật số (audio tracks, flashcard điện tử, bài tập bổ trợ trực tuyến).

6. **Nguồn lực chính (Key Resources):**
   - Tài sản trí tuệ và công nghệ: Thuật toán đề xuất combo sách độc quyền dựa trên đồ thị có hướng Kahn, bộ quy tắc taxonomy sách chuẩn hóa và hệ thống phần mềm **fabulous** software architecture được tối ưu hóa cao độ.
   - Nguồn lực con người: Đội ngũ kỹ sư phát triển phần mềm, chuyên viên biên tập dữ liệu giáo trình tiếng Anh.
   - Cơ sở vật chất: Hệ thống máy chủ cloud, kho hàng lưu trữ sách và quy trình đóng gói.

7. **Hoạt động chính (Key Activities):**
   - Nghiên cứu, chuẩn hóa và cập nhật liên tục metadata học tập cho các đầu sách mới xuất bản.
   - Phát triển, bảo trì và kiểm thử tự động nền tảng website thương mại điện tử (Full-stack MERN/Node + React).
   - Quản lý chuỗi cung ứng: Nhập kho, kiểm đếm tồn kho, đóng gói và phối hợp đối tác giao vận.
   - Chăm sóc khách hàng và tiếp nhận phản hồi cải tiến chất lượng combo.

8. **Đối tác chính (Key Partners):**
   - Các nhà xuất bản và đơn vị phân phối sách giáo trình uy tín trong và ngoài nước.
   - Đơn vị cung cấp dịch vụ logistics và chuyển phát nhanh (Giao Hàng Nhanh, Giao Hàng Tiết Kiệm, Viettel Post).
   - Cổng trung gian thanh toán điện tử (VNPay, MoMo, ZaloPay, VietQR).
   - Các câu lạc bộ tiếng Anh tại các trường đại học (kênh đại sứ sinh viên).

9. **Cơ cấu chi phí (Cost Structure):**
   - Giá vốn hàng bán (COGS): Chi phí nhập sách trực tiếp từ các nhà phân phối.
   - Chi phí hạ tầng kỹ thuật: Chi phí máy chủ cloud hosting, tên miền, chứng chỉ SSL và sao lưu dữ liệu.
   - Chi phí bao bì đóng gói và bảo quản sách chống ẩm, chống sốc trong quá trình vận chuyển.
   - Chi phí marketing và khuyến mãi thúc đẩy chuyển đổi người dùng mới.

---

## 5. ĐÁNH GIÁ TÍNH KHẢ THI CỦA DỰ ÁN

### 5.1. Khả thi về mặt kỹ thuật (Technical Feasibility)
- **Kiến trúc hệ thống ổn định:** Sử dụng ngăn xếp công nghệ phổ biến, hiệu năng cao gồm Node.js / Express cho tầng Backend, React.js cho tầng Frontend và cơ sở dữ liệu quan hệ MySQL cho tầng lưu trữ.
- **Thuật toán tất định, kiểm thử 100%:** Thuật toán đề xuất combo dựa trên giải thuật Kahn và Heuristic 1-Opt đã vượt qua trọn vẹn 21/21 ca kiểm thử tự động (`twenty-profiles.test.cjs`), với thời gian phản hồi trung bình chỉ **~210 ms** (thấp hơn nhiều so với ngưỡng cam kết 2.000 ms).
- **Tính khả thi tích hợp:** Các API giỏ hàng, đặt hàng, quản lý kho và theo dõi chuyển đổi đã được chuẩn hóa theo đúng hợp đồng giao tiếp (API Contract).

### 5.2. Khả thi về mặt tài chính & Vận hành (Financial & Operational Feasibility)
*(Thống nhất với mô hình định giá và chi phí của Khôi - KHOI-07/R02)*:
- **Cơ cấu giá và biên lợi nhuận:**
  - Đơn giá trung bình sách lẻ: **120.000đ - 220.000đ/cuốn**.
  - Giá trị đơn hàng combo trung bình: **350.000đ - 650.000đ/combo** (từ 2 đến 3 cuốn).
  - Biên lợi nhuận gộp (Gross Margin): Ước tính đạt từ **28% đến 35%** dựa trên mức chiết khấu thương mại thông thường từ các đơn vị phát hành sách cho đại lý.
- **Điểm hòa vốn (Break-even Point - BEP):**
  - Chi phí cố định hàng tháng (định phí: hosting, công cụ quản lý, kế toán): Ước tính khoảng 3.500.000đ - 5.000.000đ/tháng trong giai đoạn đầu.
  - Với mức đóng góp trung bình 90.000đ/combo bán ra, điểm hòa vốn vận hành hàng tháng chỉ cần đạt khoảng **40 - 55 combo**, hoàn toàn khả thi khi tiếp cận thị trường sinh viên tại TP.HCM.

---

## 6. CĂN CỨ PHÁP LÝ VÀ TUÂN THỦ QUY ĐỊNH THƯƠNG MẠI ĐIỆN TỬ VIỆT NAM

StudyShelf English cam kết thiết kế và vận hành tuân thủ nghiêm túc khung pháp lý hiện hành của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam:

1. **Nghị định số 52/2013/NĐ-CP của Chính phủ về Thương mại điện tử:**
   - Công bố đầy đủ, chính xác thông tin về đơn vị sở hữu website, địa chỉ liên hệ và cơ chế tiếp nhận khiếu nại tại chân trang (Footer).
   - Cung cấp thông tin chi tiết về sản phẩm: Tên sách, tác giả, nhà xuất bản, năm xuất bản, giá bán đã bao gồm thuế (nếu có), tình trạng tồn kho thực tế.
   - Xây dựng quy trình giao kết hợp đồng trực tuyến rõ ràng: Khách hàng có bước kiểm tra lại thông tin giỏ hàng, thông tin giao hàng và xác nhận đơn hàng trước khi tiến hành thanh toán.
2. **Nghị định số 85/2021/NĐ-CP (sửa đổi, bổ sung một số điều của Nghị định số 52/2013/NĐ-CP):**
   - Công khai minh bạch chính sách giao nhận, phương thức thanh toán, thời gian vận chuyển dự kiến và chi phí vận chuyển.
   - Công khai quy trình đổi trả sách và hoàn tiền đối với các trường hợp sách bị lỗi kỹ thuật (rách trang, thiếu trang, in mờ).
3. **Nghị định số 13/2023/NĐ-CP của Chính phủ về Bảo vệ dữ liệu cá nhân:**
   - Thu thập thông tin người dùng (họ tên, email, số điện thoại, địa chỉ giao nhận) dựa trên sự đồng thuận rõ ràng của khách hàng tại bước đăng ký tài khoản và thanh toán.
   - Cam kết chỉ sử dụng dữ liệu vào mục đích xử lý đơn hàng và tính toán lộ trình học cá nhân hóa; tuyệt đối không chia sẻ hoặc bán dữ liệu cho bên thứ ba.
   - Bảo đảm an toàn kỹ thuật: Mật khẩu người dùng được băm một chiều bằng thuật toán an toàn (Bcrypt), kiểm soát truy cập thông qua JSON Web Token (JWT) và bảo vệ phiên làm việc.

---

## 7. KẾT LUẬN

Báo cáo R03 đã thiết lập cơ sở lý luận kinh doanh vững chắc, chứng minh tính cấp thiết, tính độc đáo và tính khả thi toàn diện của dự án StudyShelf English. Mô hình kinh doanh B2C kết hợp công nghệ đề xuất lộ trình là hướng đi chiến lược giúp giải quyết triệt để nỗi đau của người tự học, tạo tiền đề vững chắc cho việc triển khai thực tế.

