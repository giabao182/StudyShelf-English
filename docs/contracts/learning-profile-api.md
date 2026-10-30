# API hồ sơ học tập và điểm nối giao diện

Các URL dùng prefix `/api`. Xác thực bằng `Authorization: Bearer <token>`.
User_ID lấy từ token đã xác minh; không nhận userId, quyền hay thông tin User
trong body. HTTP client chung gắn token và chuẩn hóa lỗi như các API hiện có.

| Endpoint | Response 200 |
|---|---|
| GET `/learning/profile` | `{ "profile": null }` nếu chưa lưu; nếu có trả ProfileDTO |
| PUT `/learning/profile` | `{ "profile": ProfileDTO }` sau khi thay toàn bộ và đọc lại bản đã lưu |

```json
{
  "goal": "GENERAL",
  "level": "B1",
  "skills": ["GRAMMAR", "READING"],
  "language": "EN_VI",
  "budgetVnd": 500000,
  "availableDays": 60,
  "dailyMinutes": 30,
  "completedBookIds": []
}
```

Các trường ngoài DTO bị từ chối. Goal phải tồn tại và active; TOEIC trả 400.
Level A1–C1; language EN/EN_VI; 1–7 skill có trong taxonomy, không trùng.
Budget nguyên 50.000–20.000.000 VND, ngày nguyên 1–365, phút/ngày nguyên 5–600;
không tự ép chuỗi số thành số. Tiền chỉ tính tiền sách, không gồm giao hàng.
`completedBookIds` mặc định `[]`, tối đa 100 ID `BOK` + ba chữ số, không trùng.
ID đúng kiểu nhưng không tồn tại **bị bỏ khi lưu**, nên không làm điểm dừng giả
trong closure. Các mảng trả về được sắp xếp ổn định.

PUT khóa dòng User để tuần tự hóa ghi cùng tài khoản, validate taxonomy thực tế,
upsert profile và thay skills/completed books trong một transaction. Lỗi rollback
toàn bộ; không trả bản cập nhật dở. GET dùng transaction đọc nhất quán.

| Mã HTTP | Ý nghĩa |
|---|---|
| 400 | `{code:"VALIDATION_ERROR", error, details:[{field,message}]}` |
| 401 | Thiếu/hỏng/hết hạn token hoặc tài khoản không còn hợp lệ khi ghi |
| 409 | Xung đột khóa, có thể thử lại |
| 500 | Lỗi DB bất ngờ, không lộ câu SQL |

## Module và route giao diện

| Module | Điểm nối |
|---|---|
| `LearningProfilePage` (default) | `/learning-profile` |
| `RecommendationPage` (default) | `/recommendations` |
| `AdminLearningMetadata` (default) | Tab `/system/admin?tab=learning`, router hiện có tự nhận module |
| `LearningProfileService` | Taxonomy public, GET/PUT profile và lời gọi POST recommendations chuẩn bị cho PHONG-14 |
| `LearningMetadataService` | Taxonomy admin, GET/PUT metadata PHONG-04; không ghi giá/tồn kho |

Form profile dùng chung validation/đơn vị. Nháp nằm trong sessionStorage gắn User_ID;
logout hoặc loadSession gặp 401 xóa nháp, login tài khoản khác loại nháp cũ. Request cũ không cập nhật
form sau đổi phiên/sách. Lỗi lưu giữ nguyên input, nút busy ngăn gửi lặp.
Global logout khi API khác trả 401 vẫn thuộc phần phiên/HTTP client tiếp theo;
không tuyên bố đã thêm interceptor đó trong lượt này.
Login nhận `location.state.from`, chỉ cho đường dẫn nội bộ hợp lệ và tránh vòng
về trang xác thực; mặc định `/`. Thành công sau retry profile cũng quay lại được.

API `/recommendations` thật **chưa triển khai**. Test FE mock success/error;
404/503 trên app thật báo chức năng đang hoàn thiện và giữ form đã lưu. Không
tạo combo giả, không có màn hình kết quả PHONG-16 trong lượt này.

## Kiểm thử trong gsurf

Từ repo root, không thay README hướng dẫn gốc:

```powershell
(& 'C:\Users\Admin\anaconda3\shell\condabin\conda-hook.ps1')
conda activate gsurf
npm.cmd --prefix Back-end test
npm.cmd --prefix Back-end run test:integration
$env:CI='true'
npm.cmd --prefix my-app test -- --watchAll=false --runInBand
Remove-Item Env:CI
npm.cmd --prefix my-app run build
node Back-end/scripts/build-learning-seeds.cjs --check
node my-app/scripts/check-browser-bundle.cjs
```

Integration test cần MySQL local (mặc định 127.0.0.1:3307). Tạo DB ngẫu nhiên,
áp seed nền và 000/010/030 qua runner thật, chỉ ghi fixture và dọn DB đó trong
finally. Các test mặc định skip integration khi chưa bật rõ ràng. Không áp vào
BookHubVN; test kiểm tra baseline DB ứng dụng trước/sau.

## Mở preview trên dữ liệu thử

Terminal 1 (gsurf):

```powershell
node Back-end/tests/learning-workflow.test.cjs --serve
```

Script in URL loopback có cổng ngẫu nhiên và tên DB thử. Giữ terminal chạy;
Ctrl+C kết thúc và dọn fixture. Demo user `hanh_h`, admin `alice_n`, cùng mật khẩu
`Demo@123456` **chỉ trong DB thử**. Nếu ngắt cưỡng bức tiến trình, có thể còn DB thử;
chỉ dọn tên DB được script in ra sau khi xác minh, không xóa DB ứng dụng.

Terminal 2 (gsurf), thay PORT bằng cổng API vừa được in:

```powershell
$env:REACT_APP_API_URL='http://127.0.0.1:PORT/api'
$env:HOST='127.0.0.1'
$env:PORT='3005'
$env:BROWSER='none'
npm.cmd --prefix my-app start
```

Mở URL FE được terminal in, `/learning-profile`, `/recommendations`, `/system/admin?tab=learning`.
Kiểm tra lưu/tải lại, validation, chuyển sách, logout/login và trạng thái chưa có
API đề xuất. API preview chỉ mount auth/catalog/metadata/profile cần cho các task
này; không phải server checkout đầy đủ. Có thể gọi HTTP trực tiếp:

```powershell
$api='http://127.0.0.1:PORT/api'
$session=Invoke-RestMethod "$api/login" -Method Post -ContentType 'application/json' -Body '{"username":"hanh_h","password":"Demo@123456"}'
$headers=@{Authorization="Bearer $($session.token)"}
Invoke-RestMethod "$api/learning/profile" -Headers $headers
$body='{"goal":"GENERAL","level":"B1","skills":["GRAMMAR","READING"],"language":"EN_VI","budgetVnd":500000,"availableDays":60,"dailyMinutes":30,"completedBookIds":[]}'
Invoke-RestMethod "$api/learning/profile" -Method Put -Headers $headers -ContentType 'application/json' -Body $body
```
