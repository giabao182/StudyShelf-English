# Bàn giao cuối buổi — 20/10/2026

## Mục tiêu và quyết định

- Dự án hiện tại: StudyShelf English, môn Electronic Commerce (CO3027), học kỳ 261.
- Dùng website bán sách của môn Cơ sở dữ liệu học kỳ 251 làm nền để phát triển.
- Giữ React + Express + MySQL; ưu tiên tái sử dụng phần thương mại điện tử hiện có.
- Phiên làm việc tiếp theo mới bắt đầu điều chỉnh sản phẩm theo ý tưởng mới.
- Người dùng tự chạy FE, BE và Docker. Không tự khởi động/dừng ứng dụng hoặc
  container nếu người dùng chưa yêu cầu rõ.
- Repo mới: `https://github.com/giabao182/StudyShelf-English.git`, remote `origin`.
- Repo nguồn: `https://github.com/phong2201/DTB_251.git`, remote `upstream`.
- Giữ lịch sử Git của repo nguồn. Môi trường agent không kết nối được
  `github.com:443`; cần xác nhận push thành công từ terminal của người dùng.

## Trạng thái đã xác nhận

- Người dùng cài dependency frontend và backend.
- Frontend đã báo `Compiled successfully` tại `http://localhost:3000`.
- Backend chạy tại `http://localhost:3001`, API có tiền tố `/api`.
- MySQL Docker đã khởi tạo thành công, container Healthy.
- Người dùng chạy truy vấn xác nhận bảng Book có 34 dòng.
- Chưa xác minh đầy đủ luồng checkout và phân quyền bằng kiểm thử tích hợp.

## Cấu hình chạy

- Compose project: `studyshelf-local`, service: `mysql`, image: `mysql:8.4`.
- Volume đang dùng: `studyshelf-local_mysql_data_v2`.
- Volume lỗi cũ `studyshelf-local_mysql_data` được giữ nguyên.
- BE chạy trên Windows, kết nối MySQL qua `127.0.0.1:3307`.
- Database: `BookHubVN`; user demo: `bookhub`; password demo: `bookhub_local`.
- File cấu hình thực tế: `Back-end/.env`, `my-app/.env` (được Git bỏ qua).
- Cấu hình mẫu: `Back-end/.env.docker.example`, `Back-end/.env.example`,
  `my-app/.env.example`.

Các lệnh để người dùng tự chạy, tại thư mục repo:

```powershell
docker compose up -d --wait mysql
npm.cmd --prefix Back-end start
```

Ở terminal khác, cùng thư mục repo:

```powershell
npm.cmd --prefix my-app start
```

Người dùng dừng FE/BE bằng Ctrl+C, dừng database bằng `docker compose down`.
Không dùng `down -v` khi cần giữ dữ liệu.

## Tài khoản website demo

| Vai trò | Username | Mật khẩu |
|---|---|---|
| SuperAdmin | `alice_n` | `Demo@123456` |
| Khách hàng | `hanh_h` | `Demo@123456` |

Trang admin: `http://localhost:3000/system/admin`.
Các mật khẩu này chỉ dành cho bản demo cục bộ.

## Thay đổi đã chuẩn bị

- Thêm Docker Compose chạy MySQL, volume và healthcheck kiểm tra schema/routine.
- Backend đọc DB host/port/user/password/name từ biến môi trường, giữ giá trị
  mặc định cũ nếu chưa khai báo.
- Sửa `select *FROM buyer` thành `SELECT * FROM Buyer` trong seed. Lỗi hoa/thường
  này làm MySQL Linux dừng import ở 7 bảng và thiếu Book.
- Thêm script đặt mật khẩu bcrypt cho hai tài khoản demo, hỗ trợ cả placeholder
  `1` và hash mặc định cũ của seed.
- Bổ sung README, cấu hình mẫu, đánh giá tái sử dụng.
- Chưa triển khai thương hiệu, metadata hoặc thuật toán combo StudyShelf.

## Việc tiếp theo

Đã chuẩn bị [phân công 3 người](TEAM-PLAN.md), [breakdown 65 task](WORK-BREAKDOWN.md),
[CSV](TASKS.csv) và [hợp đồng tích hợp](API-CONTRACT.md). Đã phân công theo tên
Bảo, Khôi, Phong; [sổ tay nhóm](TEAM-HANDBOOK.md) gộp toàn bộ để chia sẻ.
Task mới đều Todo; chốt contract/phạm vi trước khi code.

1. Xác nhận code đã được push lên `origin/main` của repo mới. Nếu push trong môi
   trường agent bị chặn mạng, người dùng tự chạy `git push -u origin main`.
   Giữ nguồn gốc/lịch sử repo cũ; không push vào `upstream` ngoài yêu cầu.
2. Dựa trên `REUSE-ASSESSMENT.md`, chốt phạm vi StudyShelf và dữ liệu sách tiếng Anh.
3. Sửa các lỗi ưu tiên về xác thực, quyền, tính tiền và checkout trước khi mở rộng.
4. Thêm metadata, khảo sát nhu cầu, combo và giao diện phù hợp.
5. Hoàn thiện phần kinh doanh của bài tập, không chỉ tập trung vào code.

## Tài liệu gốc

- Ý tưởng: `C:\Users\DELL\Downloads\idead.md` (19 mục).
- Đề: `C:\Users\DELL\Downloads\Requirements for Assignment_S261 Electronic Ecommerce.pdf`
  (4 trang).
- Bản trích xuất đề: `../assignment-requirements-extracted.txt` tính từ thư mục repo.
- Hạn nộp trong PDF: 23:59 ngày 14/11/2026.
- Báo cáo phải bao gồm kế hoạch kinh doanh (4/10 điểm), UI/UX, demo deploy,
  source/database/hướng dẫn, slide và video giới thiệu sản phẩm/dịch vụ.
