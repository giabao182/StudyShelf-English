# Bản sửa của Bảo để Phong review — PR #11

Ngày: 10/11/2026. Nhánh: `fix/bao-pr11-review`.

Base: `50bda1c50811697d4bd60cbf0c2d47d6779cf950`, head PR #11 khi bắt đầu sửa.
Đây là bản sửa tiếp trên code của Phong, chưa merge vào `main`.

## Phạm vi thay đổi

| Finding review V3 | Cách xử lý | Regression chính |
|---|---|---|
| N01 — replay/race reset mật khẩu | Một challenge mỗi user trong MySQL; OTP và JWT dùng chung row lock/transaction, cùng hạn 15 phút. Chỉ lưu HMAC OTP, không lưu OTP/link nguyên văn. Đổi mật khẩu và consume cùng commit; lỗi ghi rollback. Challenge mới vô hiệu link cũ; cooldown gửi lại 60 giây, tối đa 5 lần sai dùng chung giữa worker/endpoint. | JWT + OTP đồng thời chỉ một lần đổi; service instance mới không dùng lại challenge; OTP rồi link sau 16 phút; sai 5 lần; DB lỗi và retry cả hai cách. |
| N02 — checkout replay sai mục tiêu | FE giữ key cho retry cùng hành động, tạo key mới khi scope/payload đổi. Backend lưu fingerprint mục tiêu/nội dung và chặn key dùng cho yêu cầu khác, cả đường replay bình thường và duplicate-key recovery. | Đổi bundle/địa chỉ với key cũ trả 409; cùng yêu cầu trả lại đúng đơn; lost response retry giữ key. |
| N03 — direct checkout vượt budget | Hai cách mua dùng chung `readBundleBudget`; direct quote và commit đọc profile snapshot, kiểm tra subtotal tiền sách. Phí giao hàng không bị tính nhầm vào budget học liệu. | Budget đúng bằng giá sách vẫn cho quote dù có ship; budget giảm/giá tăng vượt mức bị chặn ở quote và commit. |
| N04 — quote cũ ghi đè trang mới | Scope theo tài khoản/token/mục tiêu, sequence cho báo giá; kết quả cũ không cập nhật state/navigate. Apply coupon cũ không được xóa quote mới. | Quote A về sau khi mở B; hai coupon trả ngược thứ tự; logout lúc đặt hàng. |
| N05 — đơn mới kẹt spinner | Payment/retry/cancel kiểm tra scope trước reload và sau await. GET có sequence, abort và kiểm tra identity. | Action thanh toán A hoàn tất sau khi đơn B đã load không gây reload A hoặc kẹt B. |
| N06 — analytics giả/đếm lặp | Survey ghi khi lưu profile thành công, generation ghi cùng transaction tạo session. Client chỉ gửi ý định chấp nhận bundle, bắt buộc cặp session/bundle thuộc user và khớp nhau; key canonical theo bundle. Funnel bỏ event generation/survey kiểu client cũ, dedup theo session/bundle. | Client không tự ghi survey/generation; thiếu/ngoại lai/mismatched refs bị chặn; thay key client không tạo thêm acceptance; event write lỗi rollback generation. |
| N07 — fixture script trỏ DB ứng dụng | Không nạp `.env` ứng dụng; chỉ nhận `FIXTURE_DB_*`, tên `studyshelf_fixture_...`, flag xác nhận, từ chối production. Tra shipping bằng tracking ID vừa tạo. | Chỉ cấu hình DB ứng dụng không đủ để mở connection; tên sai/thiếu cấu hình/production bị từ chối. |
| N08 — cài mới thiếu learning data | Image đóng gói CSV/seed. Compose chạy `mysql → migrate → seed → backend → frontend`. Seed application là CLI bổ sung riêng, dùng transaction/ISBN guard hiện có; không reset giá/kho/metadata cũ. Sửa hướng dẫn/dataset/KPI. | CSV đóng gói khớp nguồn; generator `--check` qua; cấu hình seed cần opt in; YAML có thứ tự phụ thuộc đúng. |

Trang combo cũng dùng scope chung để kết quả cũ không sống lại khi đổi tài khoản
hoặc quay lại cùng URL. Các sửa R01–R03 đã đúng của Phong được giữ và có test bảo vệ.

## Migration và dữ liệu

Hai migration **mới**, không sửa checksum các migration đã phát hành:

- `041_password_reset_challenges.sql`: challenge dùng một lần, attempts và expiry bền.
- `042_checkout_request_fingerprint.sql`: fingerprint gắn với key của đơn hàng.

Áp migration trước khi chạy backend bản mới. Link reset phát hành ở bản RAM cũ
không có challenge trong DB và cần yêu cầu lại. Key checkout của đơn cũ không có
fingerprint sẽ nhận conflict; kiểm tra lịch sử đơn trước khi bắt đầu yêu cầu mới.

Volume MySQL mới có 34 sách kế thừa. Seed learning bổ sung **tối đa 32 edition** và
hai template; số tổng phụ thuộc ISBN đã có. Không còn giả định tự có 96 sách.
Seed giữ nguyên ISBN/template đã tồn tại, kể cả metadata cũ bị thiếu; sửa dữ liệu
đó qua admin API, không dùng seed để ghi đè. Giá/kho và thời lượng trong CSV là
giả định demo có ghi nguồn, không phải giá thương mại được cập nhật trực tiếp.

Lệnh dưới đây dành cho người kiểm thử tự chạy, chưa được thực thi trên DB ở phiên sửa:

```powershell
# Từ thư mục repo đã cấu hình Back-end/.env và JWT_SECRET
npm --prefix Back-end run migrate
node Back-end/scripts/seed-catalog.cjs --confirm-add-catalog
```

Nếu dùng full Docker, profile `app` thực hiện hai bước đó bằng service riêng;
xem [deployment/install.md](deployment/install.md). Script `populate_rich_data.js`
là công cụ overwrite **không idempotent**, chỉ dùng DB fixture disposable, không
nằm trong Compose hoặc seed cài đặt.

## Đã kiểm tra tại máy sửa

- Backend unit/contract + benchmark 20 profile: **171 pass, 0 fail, 0 skip**.
- Frontend: **109 pass, 15 suite**. Regression mới gồm các ca cũ từng FAIL và các
  ca retry/logout/coupon về ngược thứ tự.
- Production build `CI=true`: **PASS**, checker Axios trong browser bundle qua.
- Generator seed `--check`: **PASS**; CSV nguồn và bản đóng gói khớp.
- YAML Compose parse/thứ tự phụ thuộc: **PASS**.
- Parser migration đọc được hai file SQL mới; `git diff --check` qua.

Backend chạy với preload bên ngoài repo chặn live MySQL/SMTP, bỏ `test/app.test.js`
vì file đó mở HTTP listener. Nodemailer của dependencies chia sẻ tại máy này được
stub transport; đây **không phải** xác minh gửi email thật. Test service dùng query
fixtures và shared-lock fixture; chưa chứng minh locking/DDL bằng MySQL thật.
Không khởi động app, Docker, HTTP server; không migrate/seed hoặc gửi mail thật.
Cảnh báo dữ liệu Browserslist/baseline cũ vẫn còn, không làm build fail.

## Phong cần review và kiểm thử tiếp

Đọc diff từ base `50bda1c` đến commit sửa, tập trung service reset, fingerprint
checkout, budget và transaction analytics; không cần review lại toàn bộ lịch sử PR #11.

Khi tự chạy ở môi trường phù hợp:

```powershell
npm --prefix Back-end test
$env:CI='true'
npm --prefix my-app test -- --watchAll=false --runInBand
npm --prefix my-app run build
```

Tiếp tục kiểm tra trên DB thử: apply/rerun 041/042, hai worker reset JWT/OTP đồng
thời, rollback, direct checkout và seed lần hai giữ nguyên dữ liệu. Kiểm tra SMTP
test và thao tác browser đổi route/logout khi request pending. Các test MySQL
đã có phải được chủ môi trường chủ động chạy theo hướng dẫn của chúng.

Mốc tham khảo: lúc tạo nhánh, `origin/feature/phong-05` cùng trỏ `50bda1c`.
Nếu PR #11 còn mở, có thể review bản sửa bằng PR có base là nhánh đó; chỉ đưa bản
sửa vào nhánh của Phong sau khi review. Chưa approve hoặc merge PR #11 từ phiên này.
