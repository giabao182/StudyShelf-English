# BÁO CÁO KỸ THUẬT: TÍNH NĂNG ĐỀ XUẤT COMBO SÁCH CÁ NHÂN HÓA (PHONG-21)

> **Mã công việc:** PHONG-21  
> **Người thực hiện:** Phong (AI & Algorithm Engineer)  
> **Người rà soát:** Bảo (Project Lead)  
> **Tài liệu đối chiếu:** `docs/contracts/recommendation-rules.md`, `docs/qa/recommendation.md`, `docs/metrics/recommendation-results.csv`  
> **Ngày hoàn thành:** 04/11/2026  

---

## 1. GIỚI THIỆU VÀ ĐỘNG LỰC PHÁT TRIỂN

Trong thị trường bán lẻ sách học tiếng Anh trực tuyến, người tự học thường đối mặt với hiện tượng **"ngộp thông tin" (Information Overload)** và **"nghịch lý của sự lựa chọn" (Paradox of Choice)**:
- Người học không xác định được cuốn sách nào thực sự phù hợp với điểm xuất phát (CEFR A1 đến C1).
- Người học dễ mua rời rạc, dẫn đến thiếu hụt kỹ năng (ví dụ chỉ mua sách đề thi mà thiếu ngữ pháp/từ vựng nền tảng) hoặc mua vượt ngân sách cá nhân.
- Không có thứ tự học rõ ràng: Đọc sách nâng cao trước khi hoàn thành sách tiên quyết dẫn đến chán nản và bỏ dở lộ trình.

Tính năng **Đề xuất combo sách học cá nhân hóa (Personalized Book Bundle Recommendation)** tại StudyShelf giải quyết bài toán trên bằng cách biến nhu cầu học tập của người dùng thành một combo sách hoàn chỉnh, có thứ tự bước học cụ thể và được giải thích rõ ràng từng tiêu chí.

---

## 2. TRIẾT LÝ THIẾT KẾ: TẠI SAO KHÔNG SỬ DỤNG BLACK-BOX AI/ML?

Nhóm đưa ra quyết định kiến trúc quan trọng: **Không sử dụng mô hình học máy hộp đen (Black-box Machine Learning như Collaborative Filtering, Matrix Factorization, hay Deep Neural Networks)** cho lõi tạo combo, mà triển khai **Hệ chuyên gia dựa trên luật (Rule-based Expert System) kết hợp Giải thuật Đồ thị (Kahn's Topological Sort) và Tối ưu tổ hợp Cục bộ (1-Opt Heuristic)**.

Lý do cụ thể:

1. **Vấn đề Khởi đầu Lạnh (Cold-Start Problem):** Dự án StudyShelf là nền tảng mới, chưa có kho dữ liệu lịch sử hàng triệu lượt mua hay hành vi người dùng. Mô hình Collaborative Filtering sẽ hoàn toàn bất lực hoặc cho kết quả ngẫu nhiên, thiếu tin cậy.
2. **Bảo đảm 100% Ràng buộc Cứng (Hard Constraints Guarantee):** Người học có ngân sách hữu hạn (ví dụ đúng 500.000 VNĐ) và quỹ thời gian học nghiêm ngặt. Mô hình xác suất ML không thể cam kết toán học rằng giá tiền và thời lượng không bao giờ vượt ngưỡng. Trái lại, giải thuật tất định (deterministic) bảo đảm tuyệt đối mọi ràng buộc cứng.
3. **Tính minh bạch và Giải thích được (Explainable AI - XAI):** Thay vì đưa ra gợi ý không rõ lý do ("Người dùng giống bạn cũng mua cuốn này"), hệ thống StudyShelf cung cấp lý giải tường minh: *"Được chọn vì sách bổ trợ kỹ năng Listening, phù hợp trình độ B1, và là điều kiện tiên quyết cho cuốn luyện đề ở Bước 2"*.
4. **Tránh ảo giác (Hallucination):** Việc sử dụng LLM sinh chuỗi tự do có nguy cơ bịa đặt đầu sách hoặc tự sinh ra các liên kết tiên quyết phi lý. Hệ chuyên gia dựa trên taxonomy chuẩn giúp loại trừ hoàn toàn rủi ro này.

---

## 3. KIẾN TRÚC THUẬT TOÁN ĐỀ XUẤT

Thuật toán hoạt động theo quy trình 4 giai đoạn khép kín:

```mermaid
flowchart TD
    A["Hồ sơ người học (Learning Profile DTO)"] --> B["Giai đoạn 1: Lọc ứng viên hợp lệ (Filter Candidates)"]
    B --> C["Giai đoạn 2: Tính điểm đa tiêu chí (Multi-criteria Scoring)"]
    C --> D["Giai đoạn 3: Đóng tiên quyết & Sắp xếp Kahn (Topological DAG Closure)"]
    D --> E["Giai đoạn 4: Chọn combo tối ưu (Exhaustive / Heuristic 1-Opt)"]
    E --> F["Kết quả Combo: Thứ tự học + Lý do minh bạch + Chỉ số bao phủ"]
```

### 3.1. Giai đoạn 1: Lọc ứng viên hợp lệ (Candidate Filtering)
Loại bỏ ngay các sách không thỏa mãn điều kiện cơ bản:
- Trạng thái kinh doanh: Loại bỏ sách `status !== 'active'` hoặc tồn kho `stock <= 0`.
- Ràng buộc ngôn ngữ: Nếu hồ sơ yêu cầu `EN` thuần, loại trừ sách có ngôn ngữ `VI` không phù hợp.
- Khoảng trình độ (Level Compatibility): Loại trừ sách nằm ngoài dải trình độ cho phép theo ma trận CEFR (A1 đến C1).

### 3.2. Giai đoạn 2: Hệ thống tính điểm đa tiêu chí (Scoring Function)
Mỗi cuốn sách ứng viên $b$ được chấm điểm theo công thức chuẩn:

$$\text{Score}(b) = 100 \times (0.35T + 0.25L + 0.20K + 0.10R + 0.10B)$$

Trong đó hệ số $100$ chuẩn hóa điểm số về thang $0..100$, với các trọng số và thành phần tương ứng:
- **$T$ (Target match - Trọng số 35%):** Khớp mục tiêu học tập (hệ thống v1 tập trung hỗ trợ `GENERAL` và `IELTS`; mục tiêu `TOEIC` hiện là tính năng mở rộng theo lộ trình / Roadmap).
- **$L$ (Level compatibility - Trọng số 25%):** Sách khớp đúng trình độ hiện tại theo dải CEFR (A1 đến C1); sách chênh lệch 1 bậc nhận điểm thành phần tương ứng.
- **$K$ (Skills coverage - Trọng số 20%):** Tỷ lệ bao phủ các kỹ năng mục tiêu còn thiếu của người học mà cuốn sách đáp ứng.
- **$R$ (Stage match - Trọng số 10%):** Khớp giai đoạn học tập (`FOUNDATION`, `CORE`, `EXAM_PRACTICE`) theo tiến trình của người học, gắn với vai trò taxonomy tương ứng (`COURSEBOOK`, `WORKBOOK`, `PRACTICE_TEST`).
- **$B$ (Budget efficiency - Trọng số 10%):** Điểm tối ưu chi phí dựa trên tỷ lệ ngân sách ($1 - \text{price}/\text{budget}$).

### 3.3. Giai đoạn 3: Đóng tiên quyết và Sắp xếp Tô-pô (Kahn's Topological Sort)
Sách học ngoại ngữ có mối liên hệ thứ tự chặt chẽ: Không thể học cuốn *IELTS Practice Tests (B2)* nếu chưa có nền tảng *Grammar in Use (B1)*.
- Hệ thống xây dựng đồ thị có hướng $G = (V, E)$, trong đó đỉnh $V$ là các cuốn sách, cung $u \to v$ biểu thị cuốn $u$ là điều kiện tiên quyết bắt buộc phải học trước cuốn $v$.
- **Giải thuật Kahn** kiểm tra và sắp xếp với độ phức tạp thời gian tối ưu $O(|V| + |E|)$:
  1. Tính bán bậc vào (in-degree) của mọi đỉnh trong combo.
  2. Đưa các đỉnh có in-degree = 0 vào hàng đợi (Queue).
  3. Lấy đỉnh $u$ ra khỏi hàng đợi, thêm vào danh sách kết quả thứ tự học (`orderedBookIds`), giảm in-degree của các đỉnh kề.
  4. Nếu số lượng đỉnh xử lý được $< |V|$, hệ thống lập tức phát hiện chu trình phụ thuộc (`PREREQUISITE_CYCLE`) và đánh dấu combo không hợp lệ.

### 3.4. Giai đoạn 4: Chiến lược chọn combo (Hybrid Combinatorial Search)
Để đảm bảo thời gian phản hồi thực tế đạt chuẩn SLA ($t < 2.000\text{ ms}$), hệ thống phân nhánh thông minh:
- **Nhánh vét cạn (Exhaustive Combinations):** Khi số ứng viên vượt qua vòng lọc $K \le 15$, hệ thống duyệt qua các tập con có kích thước từ 1 đến 6 cuốn sách để tìm kiếm combo tối ưu có điểm số bao phủ cao nhất mà không vượt ngân sách hay thời gian, sau đó tiến hành kiểm tra đóng bao tiên quyết.
- **Nhánh Heuristic 1-Opt Local Swap:** Khi $K > 15$, bài toán tổ hợp bùng nổ cấp số nhân. Hệ thống khởi tạo tổ hợp ban đầu bằng thuật toán tham lam (Greedy), sau đó thực hiện lặp hoán đổi cục bộ 1-Opt (thay thế 1 sách bằng 1 sách khác có điểm cao hơn hoặc chi phí tốt hơn) cho đến khi đạt điểm bão hòa hoặc hết số vòng lặp tối đa.

---

## 4. PHÂN ĐỊNH RÕ RÀNG: SỐ ĐO THẬT, DỮ LIỆU FIXTURE VÀ DỰ BÁO

Để đảm bảo tính trung thực học thuật và kỹ thuật, các số liệu trong dự án được phân định rạch ròi:

### 4.1. Số đo thật (Actual Benchmarked Measurements)
- **Runtime thực tế:** Được đo bằng Node.js High-Resolution Timer (`performance.now()`) trên 20 kịch bản hồ sơ đặc tả (`twenty-profiles.test.cjs`):
  - Thời gian xử lý thấp nhất: **0.71 ms** (phát hiện chu trình P09).
  - Thời gian xử lý trung bình: **~210 ms**.
  - Thời gian xử lý tối đa: **678 ms** (nhánh Heuristic 1-Opt cho hồ sơ 4 kỹ năng P17).
  - Đạt 100% mục tiêu phi chức năng SLA ($t < 2.000\text{ ms}$).
- **Tỷ lệ pass test suite:** **21/21 tests PASS (100%)**, chứng minh toàn bộ 7 Hard Constraints được tuân thủ tuyệt đối.
- **Tính bất biến (Invariance):** Hoán vị ngược toàn bộ danh mục catalog đầu vào cho ra kết quả combo đồng nhất 100% (xác thực tại P19).

### 4.2. Dữ liệu Fixture / Giả định (Synthetic & Test Fixtures)
- Bộ dữ liệu kiểm thử gồm 32 đầu sách mẫu chuẩn CEFR và 20 hồ sơ người học định sẵn là **dữ liệu fixture** được thiết kế để bao phủ toàn bộ các trường hợp biên (edge cases): ngân sách bằng 0, ngân sách sát biên, chu trình phụ thuộc, thiếu thời gian học, sách hết hàng, sách bị ẩn.
- Các giá tiền và thời lượng học là giá trị chuẩn hóa dùng cho kiểm thử thuật toán, không phải dữ liệu thanh toán ngân hàng trực tiếp.

### 4.3. Số liệu dự báo (Forecasts & Projections)
- Tỷ lệ chuyển đổi phễu đề xuất (Funnel Conversion Rate): Dự báo đạt 12% - 18% người dùng hoàn thành tạo combo sẽ nhấn "Thêm vào giỏ hàng" và tiến hành thanh toán.
- Mức tăng quy mô đơn hàng (Average Order Value - AOV): Dự báo combo giúp tăng giá trị đơn hàng trung bình thêm 35% so với việc mua sách đơn lẻ.
- *Lưu ý:* Các chỉ số chuyển đổi này là giả thuyết kinh doanh cần được kiểm chứng qua dữ liệu telemetry thực tế từ bảng sự kiện `recommendation_events` sau khi triển khai sản phẩm.

---

## 5. CÁC GIỚI HẠN KỸ THUẬT VÀ PHẠM VI NGHIÊN CỨU

Nhóm thẳng thắn nhìn nhận các giới hạn kỹ thuật của hệ thống hiện tại:

1. **Không khẳng định Tối ưu toàn cục (No Global Optimum Guarantee):** Bài toán chọn combo là biến thể của bài toán Knapsack đa chiều (Multi-dimensional Knapsack) kết hợp ràng buộc đồ thị có hướng, vốn thuộc lớp bài toán NP-hard. Khi chuyển sang nhánh Heuristic 1-Opt ($K > 15$), thuật toán chỉ đảm bảo nghiệm tối ưu cục bộ tốt nhất trong thời gian cho phép, không khẳng định là nghiệm tối ưu tuyệt đối trên toàn bộ không gian trạng thái.
2. **Chưa đo lường Hiệu quả học tập dài hạn (Unmeasured Learning Efficacy):** Hệ thống chỉ đảm bảo tính logic và bao phủ về mặt cấu trúc tài liệu. Việc người học có thực sự nâng band IELTS hay cải thiện trình độ hay không phụ thuộc hoàn toàn vào nỗ lực cá nhân và chất lượng tiếp thu thực tế, chưa thể đo lường trong khuôn khổ dự án đồ án môn học.
3. **Phụ thuộc vào chất lượng Metadata đầu vào:** Thuật toán hoạt động dựa trên taxonomy của sách. Nếu nhân sự nhập liệu gán sai trình độ hoặc thiếu điều kiện tiên quyết trong cơ sở dữ liệu, đề xuất sẽ bị ảnh hưởng tương ứng.

---

## 6. HƯỚNG PHÁT TRIỂN TIẾP THEO

- **Cơ chế phản hồi thích ứng (Adaptive Feedback Loop):** Khi người học hoàn thành một cuốn sách và đánh giá độ khó, hệ thống tự động tái cân bằng (re-balance) các cuốn sách tiếp theo trong lộ trình.
- **Tối ưu hóa đa mục tiêu với giải thuật Di truyền (Multi-objective Genetic Algorithm - NSGA-II):** Cân bằng đồng thời giữa 3 hàm mục tiêu độc lập: Tối đa hóa bao phủ kỹ năng, Tối thiểu hóa chi phí tiền tệ, và Tối ưu hóa thời lượng học.

