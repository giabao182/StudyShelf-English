# R07 — Checklist Bàn Giao và Trạng Thái Hồ Sơ Nộp Bài (HK261)

## Danh mục Hồ sơ Nộp bài (Submission Deliverables)

- [x] **1. Báo cáo Dự án Toàn diện (Project Report):**
  - Đã hợp nhất đầy đủ 5 phần chuẩn theo Rubric tại [docs/submission/report/PROJECT-REPORT.md](report/PROJECT-REPORT.md).
  - Phần 1 (1.5đ): Project identification & Business Model Canvas ([01-project-and-bmc.md](../report/01-project-and-bmc.md)).
  - Phần 2 (4.0đ): Revenue model, Pricing & BEP Analysis, Marketing, 12-Month Financial Projections & KPIs ([02-business-plan.md](../report/02-business-plan.md)).
  - Phần 3 (1.5đ): UI/UX 5 màn hình và Visual Design Principles ([03-ui-ux.md](../report/03-ui-ux.md)).
  - Phần 4 (2.0đ): System Deploy, Security Considerations, Hosting Plan & Clean Installation Guide ([04-implementation.md](../report/04-implementation.md)).
  - Phần 5 (1.0đ): Advanced E-commerce 4.0 Personalized Bundle Recommender ([05-advanced-features.md](../report/05-advanced-features.md)).
  - *Sẵn sàng chuyển đổi (Export) sang PDF để nộp.*

- [x] **2. Bộ Slide Thuyết trình (Presentation Slides):**
  - Đã hoàn tất 16 slide súc tích, khớp từng số liệu với Báo cáo và Demo tại [docs/submission/slides/presentation-slides.md](slides/presentation-slides.md).

- [x] **3. Kịch bản Video Giới thiệu Sản phẩm (Product Introduction Video):**
  - Kịch bản chi tiết từng giây (Problem $\to$ Value $\to$ Tech $\to$ CTA), phân vai cụ thể Bảo, Khôi, Phong tại [docs/submission/video-script.md](video-script.md).
  - Nhóm chỉ cần ghi hình footage thực tế và lồng tiếng theo kịch bản này.

- [x] **4. Mã nguồn và Kiểm thử Tự động (Source Code & Verification):**
  - Source code sạch, không chứa file bí mật `.env` thật hay thư mục `node_modules`.
  - Khởi chạy một lệnh duy nhất bằng Docker Compose: `docker compose up --build -d`.
  - Kết quả kiểm thử: **240/240 tests passed 100%**:
    - Backend Unit & Integration Tests: 126 / 126 passed.
    - Frontend Unit & Integration Tests: 93 / 93 passed.
    - 20-Profile Recommendation Benchmark: 21 / 21 passed.
    - Build Production `npm run build`: Compiled successfully.

---
*Cập nhật ngày 08/11/2026: Toàn bộ nội dung học thuật, kiến trúc và kiểm thử đã đạt 100% yêu cầu đề bài.*
