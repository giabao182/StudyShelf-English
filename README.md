# StudyShelf English

Dự án website thương mại điện tử bán sách tiếng Anh cho môn **Electronic Commerce
(CO3027), học kỳ 261**.

StudyShelf English hướng đến việc giúp người học chọn combo sách theo mục tiêu,
trình độ và ngân sách. Phiên bản hiện tại đã khởi chạy được FE, BE và MySQL;
chức năng đề xuất combo và các điều chỉnh cho sách tiếng Anh sẽ được phát triển tiếp.

Mã nguồn nền được kế thừa từ bài tập môn Cơ sở dữ liệu học kỳ 251 tại
[repo nguồn DTB_251](https://github.com/phong2201/DTB_251), rồi tiếp tục phát triển
trong [repo StudyShelf-English](https://github.com/giabao182/StudyShelf-English).

## Công nghệ hiện có

- Frontend: React, Create React App, Ant Design, styled-components, Redux Toolkit.
- Backend: Node.js, Express, mysql2, JWT, bcrypt.
- Database: MySQL; script `Back-end/BookHubVN.sql` chứa bảng, dữ liệu mẫu,
  trigger, function và stored procedure.

Chi tiết phần giữ lại, lỗi cần sửa và kế hoạch chuyển đổi:
[Đánh giá tái sử dụng](docs/REUSE-ASSESSMENT.md).

[Ghi chú tiếp tục công việc](docs/HANDOFF.md) lưu trạng thái cuối buổi,
cấu hình và các việc cần làm tiếp.

## Phân công nhóm 3 người

- [Sổ tay chung cho Bảo, Khôi và Phong](docs/TEAM-HANDBOOK.md): đọc hoặc gửi một file này để có toàn bộ kế hoạch.
- [Phạm vi, người phụ trách file và lịch tích hợp](docs/TEAM-PLAN.md).
- [Breakdown 65 task: file, phụ thuộc, nghiệm thu, ước lượng](docs/WORK-BREAKDOWN.md).
- [Hợp đồng API và dữ liệu đề xuất](docs/API-CONTRACT.md).
- [Bảng task CSV](docs/TASKS.csv) để tạo board theo người phụ trách.

Đây là phân công thực hiện cho học kỳ 261. Trạng thái phần Bảo nằm ở
[BAO-IMPLEMENTATION.md](docs/BAO-IMPLEMENTATION.md); các mục học tập đã merge được
mô tả bên dưới. Không coi endpoint trong kế hoạch là đã triển khai nếu chưa có code/test.

## Tích hợp PHONG-01/02/03 với nền API

- `Back-end/scripts/migrate.js`: xử lý `DELIMITER` của file SQL, giữ nguyên thân
  procedure/trigger; lịch sử và checksum vẫn do runner quản lý.
- `Back-end/tests/learning-migration.test.cjs`: dùng runner thật cho 000/030,
  kiểm tra chạy mới/chạy lại trên DB ngẫu nhiên riêng. Không chạy DB khi tự tìm test.
- `Back-end/package.json`: `npm --prefix Back-end test` chạy unit/contract;
  `npm --prefix Back-end run test:integration` chủ động chạy test MySQL/HTTP riêng.
- `my-app/src/Services/sessionApi.js`: tải profile qua HTTP client chung.
- `my-app/src/pages/SignInPage/SignInPage.jsx`: chuyển về trang chủ khi phiên đã
  xác thực, kể cả sau khi retry profile. `App.test.js` kiểm tra luồng này cùng
  App, Redux và UserProvider.
- `Back-end/migrations/README.md`: hợp nhất hướng dẫn runner và migration học tập;
  `docs/API-CONTRACT.md`: response login khớp controller, ID lấy từ profile.

Mã ngôn ngữ vẫn là `EN`/`EN_VI`; level theo taxonomy trong contract. Không đổi
`rulesVersion` hoặc kết quả ba ví dụ đề xuất. Test HTTP metadata dùng token service
chung và secret riêng cho fixture.

Kiểm chứng trong `gsurf`: backend 26 test pass, 2 test DB được skip có chủ đích
trong lệnh mặc định; FE 23 test pass; production build thành công với cảnh báo lint
có sẵn. Lệnh integration riêng chạy migration qua runner thật và 12 nhóm HTTP/
metadata đều pass, đối chiếu xác nhận dữ liệu `BookHubVN` không đổi. Tích hợp đầy đủ
010/020 vẫn chờ các migration đó; fixture hiện dùng seed nền và 000/030.

## Metadata học tập — PHONG-04

Backend có API taxonomy công khai, taxonomy admin và GET/PUT metadata riêng cho
sách. API quản trị kiểm tra quyền từ database; không thay đổi giá hoặc tồn kho.
Hợp đồng DTO, lỗi, helper và ví dụ HTTP: [API metadata học tập](docs/contracts/learning-metadata-api.md).

| File | Nội dung triển khai |
|---|---|
| `Back-end/src/models/learningMetadataModel.js` | Đọc metadata theo lô, trả Map; taxonomy với điều kiện mở goal; validate mã/quan hệ; ghi transaction và khóa để chặn chu trình đồng thời |
| `Back-end/src/controllers/learningMetadataController.js` | Nhận request, gọi model và trả JSON/validation theo field; xử lý 404, xung đột ghi và lỗi hệ thống |
| `Back-end/src/routes/learningMetadataRoutes.js` | Bốn endpoint public/admin; tái sử dụng middleware JWT và quyền admin |
| `Back-end/src/index.js` | Đăng ký router metadata dưới `/api` |
| `Back-end/tests/learning-metadata.test.cjs` | Test MySQL/HTTP riêng; quyền, validation, rollback, concurrency, snapshot đọc và bảo toàn dữ liệu; `--serve` cho kiểm tra thủ công |
| `Back-end/tests/learning-migration.test.cjs` | Cho phép dùng lại helper tạo fixture/dọn DB; import module không tự chạy migration test |
| `docs/contracts/learning-metadata-api.md` | DTO, endpoint, điều kiện mở goal, lỗi và lệnh kiểm thử |

Chạy test trong Conda `gsurf`, cần MySQL local đã sẵn sàng:

```powershell
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
node Back-end/tests/learning-metadata.test.cjs
```

Để kiểm tra bằng HTTP thủ công, giữ server test và DB riêng bằng:

```powershell
$env:LEARNING_TEST_HTTP_PORT = '3104'
node Back-end/tests/learning-metadata.test.cjs --serve
```

API test ở `http://127.0.0.1:3104/api`; Ctrl+C dọn server/DB thử. Các lệnh này không
áp 030 hoặc ghi fixture vào `BookHubVN` đang dùng. Chưa có giao diện admin metadata,
API profile học tập, bộ sách có nguồn hoặc thuật toán đề xuất production trong task này.

Kết quả xác minh: 12 nhóm test metadata HTTP/MySQL pass; contract 18/18 pass;
migration 030 cài mới/chạy lặp/nâng cấp pass. So dữ liệu trước/sau xác nhận database
ứng dụng không đổi. Log `ER_SIGNAL_EXCEPTION` trong test metadata là lỗi fixture
được cố ý tạo để kiểm tra rollback. API sách trên nhánh Bảo ghép metadata qua helper
của Phong; bộ lọc dùng taxonomy public và goal readiness. Xem
[kiểm tra tích hợp PR #3](docs/qa/pr3-fixes.md) cho kết quả trên nhánh Bảo.

## Chạy MySQL bằng Docker Desktop

Phương án này chạy database bằng Docker, FE và BE vẫn chạy bằng npm trên máy.
Không cần cài thêm MySQL Server hoặc Workbench. File Compose dùng MySQL 8.4 và
volume riêng cho dự án; lệnh phía dưới do bạn tự thực hiện.

Mở Docker Desktop, đợi engine sẵn sàng. Tại thư mục repo:

```powershell
docker compose up -d --wait mysql
```

Lần đầu Docker tải image và tự import `Back-end/BookHubVN.sql` vào database trong
container. Script chỉ tự chạy khi thư mục dữ liệu của volume chưa được khởi tạo.
Nguồn: [MySQL Docker Official Image](https://hub.docker.com/_/mysql).

Tạo cấu hình BE nếu chưa có:

```powershell
if (-not (Test-Path -LiteralPath 'Back-end/.env')) {
    Copy-Item -LiteralPath 'Back-end/.env.docker.example' -Destination 'Back-end/.env'
}
```

Trong `Back-end/.env`, thay `JWT_SECRET` bằng chuỗi ngẫu nhiên riêng tối thiểu
32 ký tự trước khi chạy backend. Có thể tạo chuỗi bằng:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Không dùng giá trị mẫu hoặc commit secret vào Git. Backend sẽ không khởi động nếu
secret thiếu, còn là placeholder hoặc ngắn hơn yêu cầu.

Nếu đã có `Back-end/.env`, tự cập nhật các biến DB theo
`Back-end/.env.docker.example`: host `127.0.0.1`, port `3307`, user `bookhub`,
password `bookhub_local`, database `BookHubVN`. Đây là tài khoản demo cục bộ.
Giữ `JWT_SECRET` là giá trị ngẫu nhiên riêng; không chép giá trị placeholder.

Terminal BE, từ thư mục repo:

```powershell
npm --prefix Back-end ci
npm --prefix Back-end start
```

Terminal FE, từ thư mục repo (đã cài dependency thì chỉ chạy lệnh start):

```powershell
npm --prefix my-app start
```

Đặt `REACT_APP_API_URL=http://localhost:3001/api` trong `my-app/.env`.
Mở `http://localhost:3000` sau khi frontend biên dịch xong.

### Tài khoản demo trên website

File seed ban đầu chèn mật khẩu `1`, rồi ở cuối file đổi thành bcrypt của `1`.
Nếu import bị ngắt trước bước cuối, các tài khoản còn mật khẩu thô sẽ không khớp
với BE. File `Back-end/docker-demo-accounts.sql` đặt riêng hai tài khoản demo:

| Vai trò | Username | Mật khẩu |
|---|---|---|
| SuperAdmin | `alice_n` | `Demo@123456` |
| Khách hàng | `hanh_h` | `Demo@123456` |

File này tự chạy sau seed khi Docker khởi tạo một volume mới. Nếu database đã
khởi tạo trước khi thêm file, tự áp dụng từ thư mục repo bằng PowerShell:

```powershell
Get-Content -Raw -Encoding UTF8 Back-end/docker-demo-accounts.sql | docker compose exec -T mysql mysql -u bookhub -pbookhub_local BookHubVN
```

Lệnh dùng tài khoản database demo của Compose. Script chỉ cập nhật hai user còn
mật khẩu placeholder `1` hoặc hash mặc định của seed; giữ các mật khẩu khác và
không xóa database.
Các tài khoản website demo này khác tài khoản MySQL `bookhub`.

Kiểm tra database/container khi có lỗi:

```powershell
docker compose ps
docker compose logs --tail 80 mysql
```

Chỉ mở MySQL trong terminal khi cần xem dữ liệu:

```powershell
docker compose exec mysql mysql -u bookhub -p BookHubVN
```

Nhập mật khẩu demo `bookhub_local` khi được hỏi. Không cần MySQL client trên máy.

Dừng FE/BE bằng Ctrl+C trong từng terminal, dừng database bằng:

```powershell
docker compose down
```

Lệnh `down` giữ dữ liệu trong volume. Không thêm `-v` nếu muốn giữ dữ liệu.
Thay mật khẩu trong Compose sau lần khởi tạo đầu tiên không tự đổi mật khẩu
đã lưu trong MySQL. Nếu init lỗi, xem log trước khi chạy lại hoặc xử lý volume.
Chưa chạy container/import SQL để kiểm chứng tương thích schema trong lần cấu hình này.

### Khắc phục database chỉ có 7 bảng, thiếu Book

Đã xác nhận qua kết nối chỉ đọc: database bị ngắt import sau khi tạo `Buyer`.
Nguyên nhân là câu `select *FROM buyer` dùng sai hoa/thường, trong khi MySQL Linux
đang có `lower_case_table_names=0`. Đã sửa thành `SELECT * FROM Buyer`.
Tham khảo [quy tắc tên bảng MySQL](https://dev.mysql.com/doc/refman/8.4/en/identifier-case-sensitivity.html).

Compose hiện dùng volume mới `studyshelf-local_mysql_data_v2`; volume cũ
`studyshelf-local_mysql_data` được giữ lại. Bạn tự khởi tạo lại database demo:

```powershell
docker compose down
docker compose up -d --wait mysql
```

Không thêm `-v`. Volume mới sẽ nhận file SQL đã sửa và tài khoản demo. Việc này
chuyển ứng dụng sang bản database demo mới; dữ liệu tự tạo trong volume cũ không
tự chuyển sang volume mới.

Xác minh sau khi khởi tạo xong:

```powershell
docker compose exec mysql mysql -u bookhub -pbookhub_local BookHubVN -e "SHOW TABLES; SELECT COUNT(*) AS books FROM Book;"
```

Nếu `up --wait` báo lỗi, đọc `docker compose logs --tail 100 mysql` để tìm lỗi
SQL đầu tiên. Chưa chạy việc tạo volume/import lại thay người dùng.

## Chuẩn bị chạy bản hiện tại

Cần Node.js/npm và MySQL đang chạy. Tính tương thích của toàn bộ ứng dụng với
phiên bản Node đang dùng cần được xác nhận bằng build và chạy thực tế.

Tại thư mục repo, cài đúng dependency từ các lockfile:

```powershell
npm ci
npm --prefix Back-end ci
npm --prefix my-app ci
```

Tạo cấu hình nếu chưa có file `.env` (PowerShell):

```powershell
if (-not (Test-Path -LiteralPath 'Back-end/.env')) {
    Copy-Item -LiteralPath 'Back-end/.env.example' -Destination 'Back-end/.env'
}
if (-not (Test-Path -LiteralPath 'my-app/.env')) {
    Copy-Item -LiteralPath 'my-app/.env.example' -Destination 'my-app/.env'
}
```

Điền cấu hình MySQL trong `Back-end/.env` theo `.env.example`. Backend đọc
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; `JWT_SECRET` phải là
chuỗi ngẫu nhiên riêng tối thiểu 32 ký tự (không dùng placeholder); khi không khai báo,
host/port/user/database mặc định lần lượt là `127.0.0.1`/`3306`/`root`/`BookHubVN`.

Script SQL **xóa và tạo lại database `BookHubVN`**. Chỉ import vào MySQL dành riêng
cho demo, sau khi kiểm tra không có dữ liệu cần giữ trong database cùng tên.
Chưa import script này trong lần đánh giá ban đầu.

Sau khi chuẩn bị database, chạy từ thư mục repo:

```powershell
npm start
```

- Frontend mặc định: `http://localhost:3000`.
- Backend mặc định: `http://localhost:3001`.
- API: `http://localhost:3001/api`.

Có thể chạy riêng ở hai terminal:

```powershell
npm run server
```

```powershell
npm run client
```

Kiểm tra build frontend:

```powershell
npm --prefix my-app run build
```

## Trạng thái xác minh ban đầu

Ngày 20/10/2026, tại commit `00b0e0e`:

- Kiểm tra cú pháp bằng `node --check`: 36 file backend đạt.
- Kiểm tra tĩnh đường dẫn import tương đối frontend: không phát hiện file thiếu.
- Chưa xác nhận build hoặc luồng mua hàng chạy thành công: dependency chưa cài
  đủ, môi trường thực thi bị chặn tải npm, và dịch vụ MySQL80 đang dừng.
- Bộ test frontend còn test mẫu Create React App; backend chưa có test nghiệp vụ.

Các kiểm tra tĩnh trên không thay thế kiểm thử chạy ứng dụng. Xem tài liệu đánh
giá trước khi triển khai công khai hoặc dùng dữ liệu thật.

### Cập nhật sau khi người dùng chạy thử

- Frontend đã biên dịch thành công tại `http://localhost:3000`.
- Backend đã chạy tại cổng 3001 và kết nối được MySQL Docker.
- Sau khi sửa lỗi tên bảng trong seed, container MySQL Healthy và người dùng
  xác nhận `SELECT COUNT(*) FROM Book` trả về 34.
- Chưa hoàn tất kiểm thử tích hợp checkout/phân quyền; xem đánh giá tái sử dụng.
