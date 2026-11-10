# R07 — Checklist Bàn Giao và Trạng Thái Hồ Sơ Nộp Bài (HK261)

## Danh mục Hồ sơ Nộp bài (Submission Deliverables)

- [ ] **1. Báo cáo Dự án Toàn diện (Project Report):**
  - [x] Đã hoàn thiện nội dung Markdown 5 phần chuẩn theo Rubric tại [docs/submission/report/PROJECT-REPORT.md](report/PROJECT-REPORT.md):
    - Phần 1 (1.5đ): Project identification & Business Model Canvas ([01-project-and-bmc.md](../report/01-project-and-bmc.md)).
    - Phần 2 (4.0đ): Revenue model, Pricing & BEP Analysis, Marketing, 12-Month Financial Projections & KPIs ([02-business-plan.md](../report/02-business-plan.md)).
    - Phần 3 (1.5đ): UI/UX 5 màn hình và Visual Design Principles ([03-ui-ux.md](../report/03-ui-ux.md)).
    - Phần 4 (2.0đ): System Deploy, Security Considerations, Hosting Plan & Clean Installation Guide ([04-implementation.md](../report/04-implementation.md)).
    - Phần 5 (1.0đ): Advanced E-commerce 4.0 Personalized Bundle Recommender ([05-advanced-features.md](../report/05-advanced-features.md)).
  - [ ] **Trạng thái xuất bản:** *Bản thảo hoàn tất (Draft / Ready to Export)* — Sẵn sàng kết xuất file PDF chính thức trước hạn nộp.

- [ ] **2. Bộ Slide Thuyết trình (Presentation Slides):**
  - [x] Đã hoàn tất 16 slide Markdown súc tích, đồng bộ số liệu tài chính và thuật toán tại [docs/submission/slides/presentation-slides.md](slides/presentation-slides.md).
  - [ ] **Trạng thái xuất bản:** *Bản thảo hoàn tất (Draft / Ready to Export)* — Sẵn sàng kết xuất file trình chiếu PDF/PPTX.

- [ ] **3. Video Giới thiệu Sản phẩm (Product Introduction Video):**
  - [x] Đã hoàn tất kịch bản chi tiết từng phân cảnh (Problem $\to$ Value $\to$ Tech $\to$ CTA), phân vai cụ thể Bảo, Khôi, Phong tại [docs/submission/video-script.md](video-script.md).
  - [ ] **Trạng thái xuất bản:** *Kịch bản sẵn sàng (Script Ready / Ready to Record)* — Chờ quay dựng footage màn hình và xuất file MP4 hoàn chỉnh.

- [x] **4. Mã nguồn và Kiểm thử Tự động (Source Code & Verification):**
  - [x] Source code sạch, không chứa file bí mật `.env` thật hay thư mục `node_modules`.
  - [x] Khởi chạy bằng Docker Compose: `docker compose --profile app up --build -d` (bắt buộc cờ `--profile app` để khởi động đồng thời cả frontend và backend).
  - [x] Tài khoản demo kiểm thử: Quản trị viên (`alice_n` / `Demo@123456`), Khách hàng (`hanh_h` / `Demo@123456`).
  - [x] Kiểm thử tự động và Build production:
    - Backend: xem kết quả trên commit và phạm vi kiểm thử trong [bàn giao sửa PR #11](../PR11-FIX-HANDOFF.md). Không gộp unit/fixture với MySQL integration chưa chạy.
    - Frontend: test giao diện/store và regression checkout, response về muộn được kiểm tra riêng trên bản sửa.
    - 20-Profile Recommendation Benchmark: 21 / 21 tests PASS 100% (Profile P09 cycle detection đã khắc phục, Profile P17 heuristic đáp ứng chuẩn SLA).
    - Build Production `npm run build`: kiểm tra với `CI=true`; xem kết quả tại tài liệu bàn giao.

---
*Cập nhật ngày 09/11/2026: Đã hoàn thiện toàn bộ mã nguồn, cấu hình triển khai, kịch bản và dữ liệu Markdown; các tài liệu media (PDF, video MP4) ở trạng thái Draft/Sẵn sàng xuất bản.*
