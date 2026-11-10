# Hướng dẫn tự kiểm tra phần Phong trên browser

Mục đích: kiểm tra giao diện thật, thao tác bàn phím, responsive và luồng request
giữa FE/BE. Đây là checklist **chưa chạy bằng tay**, không phải báo cáo đã pass.
Làm lần lượt phần 1–5, chụp ảnh theo phần 6 rồi gửi lại. Dự kiến 25–40 phút.

Phạm vi: PHONG-07/08/15 và điểm nối metadata/profile. Seed, score, closure, vòng
dài và transaction đã có test tự động; không có màn hình để kiểm hết các phần đó.
API tạo combo PHONG-14 và màn hình kết quả PHONG-16 **chưa có**.

## 1. Mở đúng môi trường thử — hai terminal

Không dùng `npm start` ở root cho lượt kiểm tra này: cần FE trỏ vào API/DB thử
riêng. Không chạy seed, migration hoặc file demo accounts trực tiếp vào BookHubVN.
Các lệnh dưới không sửa README, `.env` hay DB ứng dụng.

### Terminal 1: MySQL và API thử

Mở PowerShell tại repo, chạy:

```powershell
cd D:\StudyShelf-English
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
docker compose ps mysql
```

Nếu container hiện có đang dừng, mở Docker Desktop rồi chạy:

```powershell
docker compose start mysql
docker compose ps mysql
```

Chờ MySQL `healthy`, cổng local 3307. Nếu báo không có container hoặc không kết
nối được Docker, gửi nguyên lỗi; không xóa volume hay tạo lại DB để thử.

Tiếp tục:

```powershell
node Back-end/tests/learning-workflow.test.cjs --serve
```

Chờ dòng tương tự:

```text
Learning workflow preview: http://127.0.0.1:59081/api; DB=studyshelf_learning_test_...
```

**Cổng 59081 chỉ là ví dụ.** Mỗi lần chạy có thể khác. Copy riêng đoạn URL
`http://127.0.0.1:<cổng vừa in>/api`, không copy phần `; DB=...`.
Script tự tạo DB thử, áp schema và seed sách/template/tài khoản trong DB đó.
Giữ terminal này chạy suốt lượt test. Không cần sửa JWT_SECRET trong `.env`:
preview dùng secret riêng.

### Terminal 2: FE trỏ vào API vừa mở

Mở PowerShell khác, chạy toàn bộ khối sau:

```powershell
cd D:\StudyShelf-English
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
$apiBase = Read-Host 'Dan URL API vua in o terminal 1, ket thuc bang /api'
$env:REACT_APP_API_URL = $apiBase.Trim().TrimEnd('/')
$env:HOST = '127.0.0.1'
$env:PORT = '3005'
$env:BROWSER = 'none'
npm.cmd --prefix my-app start
```

Khi được hỏi, dán URL API từ terminal 1 rồi Enter. Chờ `Compiled successfully`
hoặc `Compiled with warnings` và URL FE. Nếu 3005 bận, có thể đồng ý cổng khác;
**mở đúng URL FE terminal in ra**. Dùng `127.0.0.1`, không đổi sang localhost vì
preview chỉ cho CORS từ `http://127.0.0.1:<cổng>`.

Các ví dụ bên dưới giả sử FE là `http://127.0.0.1:3005`; thay 3005 nếu cần.
Nên dùng cửa sổ ẩn danh mới để không mang token cũ của app khác vào preview.

### Tài khoản chỉ dành cho DB thử này

| Loại | Username | Password |
|---|---|---|
| Người dùng thường | `hanh_h` | `Demo@123456` |
| Admin | `alice_n` | `Demo@123456` |

## 2. Chuẩn bị DevTools và cách xem request

1. Nhấn F12 → tab **Network** → chọn **Fetch/XHR**.
2. Bật **Disable cache** khi DevTools mở; để tốc độ **No throttling**.
3. Xóa danh sách request bằng nút Clear trước mỗi case cần đếm request.
4. Chọn một request → **Payload** để xem dữ liệu gửi, **Response** để xem dữ liệu trả.
5. Chụp kèm URL trang hoặc tên request và cột Status. Với lỗi, chụp thêm Console.

Các URL dễ nhầm:

| Request | Dùng làm gì |
|---|---|
| GET `/api/profile` | Xác nhận tài khoản/quyền cho phiên đăng nhập |
| GET `/api/learning/profile` | Đọc hồ sơ học tập |
| PUT `/api/learning/profile` | Lưu hồ sơ học tập |
| GET `/api/learning/taxonomies` | Danh mục lựa chọn cho form thường |
| GET/PUT `/api/admin/books/BOKxxx/learning-metadata` | Đọc/lưu metadata của sách đang chọn |
| POST `/api/recommendations` | Điểm nối API combo chưa triển khai |

Tên trong Network có thể đều là `profile`; rê chuột lên tên để xem URL đầy đủ.
**OPTIONS/preflight 204 không phải request GET bị gọi thêm.** Không chụp/copy
Authorization, token trong Local Storage, response `/login` hoặc HAR nguyên bản.
Response DTO profile/metadata và cột status đủ để kiểm tra.

## 3. Các case chính — làm theo thứ tự

### B01 — Chưa đăng nhập → khảo sát → login quay lại

1. Trong cửa sổ ẩn danh mới, mở `http://127.0.0.1:3005/recommendations`.
2. Phải được chuyển tới `/sign-in`.
3. Đăng nhập `hanh_h`.
4. Sau khi tải phiên xong, phải quay lại **`/recommendations`**, thấy form khảo sát.

**Đạt:** không kẹt ở sign-in, không quay về trang chủ, không trắng trang; form có
GENERAL/IELTS, level, skills, ngân sách, ngôn ngữ, ngày/phút và sách đã học.
TOEIC không xuất hiện trong mục tiêu public.

**Chụp:** URL `/recommendations` cùng phần đầu form sau đăng nhập (`01-login-return.png`).

### B02 — Lưu profile và refresh giữ dữ liệu

1. Mở `/learning-profile` trên cùng cửa sổ đã login.
2. Nhập bộ dữ liệu dưới đây; chọn một sách bất kỳ trong “đã học xong”, ghi lại tên/ID.

| Trường | Giá trị |
|---|---|
| Mục tiêu | GENERAL — nhãn có thể là Tiếng Anh nền tảng |
| Trình độ hiện tại | B1 |
| Kỹ năng | Ngữ pháp + Đọc |
| Ngôn ngữ tài liệu | EN_VI — nhãn song ngữ |
| Ngân sách | `500000` |
| Số ngày | `60` |
| Phút/ngày | `30` |

3. Bấm **Lưu hồ sơ học tập**, chờ thông báo “Đã lưu hồ sơ học tập.”
4. Trong Network chọn PUT `/learning/profile`: status 200, Response có `profile`.
5. Nhấn Ctrl+R. Bộ dữ liệu vừa lưu, kể cả sách đã học, phải được nạp lại.

**Đạt:** đơn vị VND/phút rõ ràng; thời gian khả dụng là **1800 phút**; payload tiền/
ngày/phút là number, không phải chuỗi; skills là mã, completedBookIds là BOKxxx.

**Chụp:** form sau refresh (`02-profile-refresh.png`), PUT → Response không có token
(`03-profile-response.png`). Việc lưu draft trước đó không thay thế kiểm tra PUT 200.

### B03 — Validation và sửa lỗi

Trên form profile, thử từng dòng sau, bấm Lưu rồi sửa về giá trị hợp lệ trước dòng tiếp:

| Thử nhập | Kết quả cần thấy |
|---|---|
| Bỏ chọn tất cả kỹ năng | Lỗi yêu cầu chọn kỹ năng, không có PUT mới |
| Ngân sách `49999`, sau đó `20000001` | Lỗi khoảng 50.000–20.000.000 |
| Ngày `0`, sau đó `366` | Lỗi khoảng 1–365 |
| Phút/ngày `4`, sau đó `601` | Lỗi khoảng 5–600 |
| Ngân sách `50000.5` | Lỗi yêu cầu số nguyên |

**Đạt:** lỗi nằm cạnh trường liên quan, các trường còn lại giữ nguyên. Sửa về
500000/60/30, chọn lại skills rồi lưu thì thành công, lỗi cũ biến mất.

**Chụp:** một lỗi kỹ năng hoặc ngân sách có cả trường nhập (`04-validation.png`).

### B04 — Mất mạng khi lưu không làm mất input

1. Đảm bảo form đã tải xong, đổi ngân sách thành `654321` nhưng chưa lưu.
2. Network → menu tốc độ → chọn **Offline**. Không refresh trang.
3. Bấm Lưu. Phải có thông báo lỗi, ngân sách vẫn là 654321, các mục khác còn nguyên.
4. Chuyển về **No throttling**, bấm Lưu lại; phải thành công.

**Đạt:** không crash, nút hết trạng thái busy sau lỗi, có thể sửa/lưu lại.
Chỉ có lỗi mạng trong lúc chủ động Offline là đúng; nếu lỗi vẫn tiếp tục sau bật
mạng thì ghi Fail và chụp Console/Network.

**Chụp:** thông báo lỗi cùng input 654321 (`05-offline-preserve.png`).

### B05 — Nút tạo đề xuất khi API thật chưa có

1. Mở `/recommendations`, chọn dữ liệu hợp lệ như B02.
2. Xóa Network, bấm **Tạo đề xuất** một lần.
3. Phải có PUT `/learning/profile` 200, sau đó POST `/recommendations` 404
   (hoặc 503 nếu server sau này tạm trả chưa sẵn sàng).

**Đạt:** hiện “Đã lưu hồ sơ. Chức năng tạo đề xuất đang được hoàn thiện…”;
form còn dữ liệu, không trắng trang và không hiện combo giả. **404 ở request này
là kết quả dự kiến của lượt hiện tại**, không phải yêu cầu phải có màn hình kết quả.

**Chụp:** thông báo trên form (`06-generate-pending.png`) và Network hai request
PUT/POST với status (`07-generate-network.png`).

### B06 — Logout/đổi tài khoản không mang nháp sang chủ mới

1. Với `hanh_h`, vào profile, đổi ngân sách thành `987654`, **không bấm Lưu**.
2. Menu tài khoản → Đăng xuất.
3. Mở `/learning-profile`: phải tới sign-in. Login `alice_n`.
4. Profile của admin không được tự xuất hiện nháp 987654 của hanh_h.
5. Với admin, lưu một profile khác (ví dụ IELTS/B2, Nghe + Viết, ngân sách 800000).
6. Logout rồi login lại hanh_h, mở profile. Phải thấy bản **đã lưu của hanh_h**,
   không phải profile admin và không phải nháp 987654 đã bỏ khi logout.

**Đạt:** đúng chủ dữ liệu; refresh vẫn giữ đúng profile đã lưu của từng người.
Giá trị đã lưu gần nhất của hanh_h có thể là 654321 sau B04, hoặc 500000 nếu B05 đã đổi lại.

**Chụp:** hai ảnh profile, có menu/header cho biết tài khoản (`08-account-user.png`,
`09-account-admin.png`). Nếu lỗi, ghi rõ vừa logout/login từ ai sang ai.

### B07 — Admin nhập metadata, refresh đọc lại đúng sách

1. Login `alice_n`, mở `/system/admin?tab=learning`.
2. Phải có tab **Thông tin học tập**, danh sách chọn sách và form metadata.
3. Chọn **Essential Grammar in Use with Answers, Fourth Edition** (ISBN 9781107480551).
4. Ghi lại Book_ID ở lựa chọn và phút cũ. Đổi phút thành `333`, bấm **Lưu metadata**.
5. Kiểm tra PUT `.../BOKxxx/learning-metadata` 200 rồi Ctrl+R, chọn lại chính sách đó.

**Đạt:** phút vẫn 333, goal/level/skills và các mục khác giữ đúng. Có stage, role,
ngôn ngữ, topics, tiên quyết và cờ đề xuất. Không có ô sửa giá hoặc tồn kho.
Admin có thể nhìn thấy goal TOEIC “chưa mở”; điều này không mở TOEIC trên form public.

**Chụp:** form đã nạp lại, có tên/ID sách và phút 333 (`10-admin-saved.png`).

### B08 — Chặn chu trình tiên quyết và giữ form để sửa

Trong seed, sách **Essential Grammar in Use Supplementary Exercises, Third Edition**
(ISBN 9781107480612) đã cần sách chính ở B07. Ta thử tạo chiều ngược lại:

1. Vẫn chọn **sách chính** ở B07.
2. Trong “Sách cần học trước”, tick **Supplementary Exercises, Third Edition** nói trên.
3. Bấm Lưu metadata.

**Đạt:** PUT trả 400, hiển thị lỗi chu trình/tiên quyết; không báo lưu thành công.
Input vẫn còn để sửa. Refresh rồi chọn lại sách chính: quan hệ vừa bị từ chối
không được lưu. Bỏ tick quan hệ sai nếu chưa refresh trước case sau.

**Chụp:** lỗi trên form (`11-cycle-error.png`) và Response 400 chứa code/details
(`12-cycle-response.png`). Nếu không thấy sách, chụp danh sách tên/ID đang có;
không chọn đại hai sách khác vì chúng chưa chắc có quan hệ để tạo vòng.

### B09 — Đổi sách nhanh, response cũ không ghi đè form mới

1. Ở tab admin, Network → **Slow 3G** hoặc một chế độ mạng chậm sẵn có.
2. Chọn sách chính B07 rồi ngay lập tức chọn sách Supplementary Exercises của B08.
3. Chờ request xong, đối chiếu **tên/ID đang chọn** với URL GET metadata và form.

**Đạt:** đang chọn Supplementary Exercises thì phút của nó là **1500** (nếu chưa
sửa sách này), không bị đổi sang 333 của sách chính. Request sách cũ có thể bị
cancelled; đó là bình thường. Thử đổi qua lại 2–3 lần rồi trả **No throttling**.

Thử thêm nếu tiện: với mạng chậm, ở sách chính đổi phút → bấm Lưu → chuyển ngay
sang sách Supplementary. Lưu sách chính có thể vẫn hoàn tất ở server, nhưng không
được ghi form/thông báo của sách chính lên sách mới.

**Chụp:** sách đang chọn + phút tương ứng (`13-switch-book.png`). Nếu chỉ lỗi chớp
nhoáng, quay video ngắn hữu ích hơn ảnh.

### B10 — User thường không vào được form admin

1. Logout admin, login hanh_h.
2. Kiểm tra menu tài khoản: không có mục quản trị cho user thường.
3. Gõ trực tiếp `/system/admin?tab=learning`.

**Đạt:** không hiện form quản trị/sách cho phép sửa. Router hiện có có thể đưa về
trang không tìm thấy thay vì hiện chữ 403; **không bắt buộc phải thấy trang 403**.
403 của API đã kiểm thử tự động, case này kiểm tra cổng vào giao diện.

**Chụp nếu bất thường:** user thường vẫn thấy form hoặc lưu được metadata.

## 4. Giao diện desktop/mobile và bàn phím

### B11 — Responsive và tiếng Việt

1. Xem `/learning-profile`, `/recommendations` ở desktop, rộng khoảng 1366px.
2. F12 → Ctrl+Shift+M bật thanh thiết bị → chọn Responsive, đặt **390 × 844**.
3. Cuộn từ đầu tới cuối hai trang, thử mở dropdown/chọn checkbox/bấm Lưu.
4. Login admin, kiểm tra thêm tab metadata ở **390 × 844**.
5. Trả lại desktop, kiểm tra form không bị lệch sau chuyển kích thước.

**Đạt:** không cuộn ngang toàn trang, không cắt label/nút/error, ô nhập đủ rộng,
checkbox bấm được, dropdown không làm mất trường khác. Kiểm tra các chữ có dấu:
“Hồ sơ học tập”, “Kỹ năng”, “Số phút”, “Sách cần học trước”.

**Chụp:** mobile profile phần trên/dưới (`14-mobile-profile-top.png`,
`15-mobile-profile-bottom.png`) và mobile admin (`16-mobile-admin.png`).
Nếu chữ bị rời dấu/mất dấu, chụp vùng chữ và ghi Chrome/Windows đang dùng;
lỗi glyph/font được ghi riêng, không xem đó là lỗi seed/score.

### B12 — Dùng bàn phím

1. Trả No throttling, đóng/thả focus khỏi DevTools, click vùng trống của form.
2. Dùng Tab/Shift+Tab đi qua các trường và nút.
3. Dùng phím mũi tên trong select, Space bật/tắt checkbox, Enter ở nút Lưu.

**Đạt:** nhìn thấy focus, thứ tự đi hợp lý, không mắc kẹt; có thể chọn và lưu mà
không dùng chuột. Sau lỗi có thể quay lại trường để sửa. Ghi trường nào không
focus được hoặc focus quá khó nhìn.

## 5. Case nâng cao nếu tiện: login bị lỗi profile rồi thử lại

Case này kiểm tra lỗi đã từng xảy ra, làm sau các case chính.

1. Logout. Giữ URL API từ terminal 1 để phân biệt hai `/profile`.
2. Trong DevTools dùng menu lệnh Ctrl+Shift+P, tìm **Show Network request blocking**
   (tên có thể theo ngôn ngữ Chrome). Bật blocking và thêm **đúng URL**
   `http://127.0.0.1:<cổng API>/api/profile`, không chặn `/api/login` hoặc cả domain.
3. Mở `/recommendations` → sign-in → login hanh_h. Login trả token nhưng GET
   xác nhận phiên bị chặn; đóng hộp thông báo nếu có, phải thấy màn hình lỗi với **Thử lại**.
4. Tắt rule blocking, bấm **Thử lại**.

**Đạt:** tải phiên thành công rồi trở lại `/recommendations`, không kẹt ở form
sign-in trống. Chụp trước/sau (`17-login-retry-error.png`, `18-login-retry-ok.png`).
Nếu không tìm được request blocking, bỏ qua case này và ghi Skip; không thay bằng
Offline toàn bộ vì Offline cũng chặn POST login, không tái hiện cùng lỗi.

## 6. Gửi lại ảnh và kết quả thế nào

Ưu tiên gửi ảnh của **B01, B02, B03, B04, B05, B07, B08 và B11**. Case nào lỗi thì
gửi thêm ảnh **Console dòng đỏ đầu tiên**, Network request lỗi → Response và các
bước vừa làm. Với lỗi cần thấy trạng thái trước/sau, quay video 10–20 giây.
Không cần chụp từng request nếu mọi thứ pass.

Copy mẫu này vào tin nhắn cùng ảnh; ghi Pass / Fail / Skip từng dòng:

```text
FE URL:
API URL (không chứa token):
Chrome version / Windows:
B01 login quay lại:
B02 lưu + refresh:
B03 validation:
B04 offline giữ input:
B05 generate chưa khả dụng:
B06 đổi tài khoản:
B07 admin lưu metadata:
B08 chặn vòng:
B09 đổi sách nhanh:
B10 quyền user:
B11 desktop/mobile/font:
B12 bàn phím:
Nâng cao login/retry:
Lỗi cụ thể + ảnh tương ứng:
```

### Những tình huống cần phân biệt

| Quan sát | Cách ghi nhận |
|---|---|
| POST recommendations 404/503 + thông báo chưa khả dụng | Đúng phạm vi hiện tại |
| OPTIONS 204 bên cạnh GET/PUT | Preflight bình thường, không phải gọi trùng |
| GET profile 200/304 | Có thể do cache; xem URL đầy đủ để phân biệt profile phiên/học tập |
| Console báo 404 `/api/cart` trong preview | Preview không mount cart; ghi riêng, không tính là profile/metadata fail |
| Cảnh báo Browserslist/baseline trong terminal | Ghi riêng; không phải nguyên nhân mặc định của trang trắng |
| Vẫn thấy sáu warning useEffect cũ sau khi nhận bản sửa | Dừng riêng FE bằng Ctrl+C rồi chạy lại `npm.cmd --prefix my-app start` trong cùng terminal; gửi log mới nếu vẫn còn |
| Trang trắng, lỗi axios/create, 401 liên tục hoặc CORS | Fail khởi động/kết nối; gửi dòng đỏ đầu tiên và URL FE/API |
| Lỗi `chrome-extension://...` | Có thể từ extension; kiểm tra lại ẩn danh, không kết luận lỗi app ngay |

## 7. Kết thúc test

1. Trả Network về No throttling, tắt request blocking nếu đã bật.
2. Terminal FE: Ctrl+C, xác nhận dừng nếu được hỏi.
3. Terminal API preview: Ctrl+C, chờ thoát để script dọn đúng DB thử.
4. Không dùng `docker compose down -v`, không xóa volume hoặc BookHubVN.

Nếu terminal bị đóng cưỡng bức, giữ lại tên DB thử đã in và báo lại để dọn đúng
fixture. Đừng tự xóa các DB khác. Mỗi lần mở lại script tạo fixture mới; thay đổi
profile/metadata của lượt test cũ không được chuyển sang lượt mới.

## 8. Kiểm tra lại sau bản sửa font và warning

Giữ terminal API/DB thử đang chạy. Trong **terminal FE hiện tại**, Ctrl+C dừng FE,
rồi chạy lại `npm.cmd --prefix my-app start` (các biến URL API/cổng vẫn còn trong
terminal này). Nếu mở terminal mới, làm lại phần 1 để đặt biến môi trường đúng.

Mở đúng URL FE, nhấn **Ctrl+Shift+R**. Ở trang chủ, cuộn tới “Bạn đang hướng đến
điều gì?” và “Xây nền tảng vững vàng”. Tiêu đề đã đổi từ Georgia sang Times New Roman
để dùng đủ glyph tiếng Việt trên Windows. Chụp lại cùng vùng trong ảnh lỗi cũ,
gửi kèm log compile mới nếu còn warning useEffect. Không cần reset DB/profile.
