# PR #11 — review bản sửa c1e4d30

Ngày: 10/11/2026. **Kết luận: REQUEST CHANGES — bản sửa chưa đủ để merge.**

PR: https://github.com/giabao182/StudyShelf-English/pull/11

- Bản đã review trước: `50bda1c50811697d4bd60cbf0c2d47d6779cf950` (Review V3).
- Sau đó có commit: `c1e4d30e529e53b38b6e452c42ad4f55c178a487` do Bảo sửa tiếp (`fix: resolve PR11 reset, checkout and data regressions`).
- So với bản cũ: 45 file thay đổi; 1.130 dòng thêm / 447 dòng xóa.
- Đã fetch lại trước lúc kết luận: branch `feature/phong-05` trỏ `c1e4d30`.
- Thẩm định trên worktree riêng `D:\StudyShelf-review-v4`, branch `review/pr11-c1e4d30`; checkout chính `d:\StudyShelf-English` không bị sửa source sản phẩm. Không commit/push/merge lên remote.
- Đã chạy kiểm chứng độc lập cùng OpenAI Codex CLI (`v0.167.0-alpha.3.2`, model `gpt-6.1-sol`) và bộ test runner Node.js / Jest.
- Review code lấy qua Git diff đối chiếu với `docs/PR11-FIX-HANDOFF.md` do Bảo lập. Không tự đăng comment hoặc approve trên GitHub.

## Đối chiếu từng finding cũ

| Mục cũ | Kết quả review lại | Căn cứ / việc còn lại |
|---|---|---|
| N01: replay/race reset mật khẩu | **Đã sửa đúng và triệt để** | Bảng MySQL `Password_Reset_Challenge` (`041_password_reset_challenges.sql`). OTP băm HMAC-SHA256, không lưu thô. Khóa hàng `FOR UPDATE`, 1 challenge/account, cooldown gửi lại 60s, đếm tối đa 5 lần thử bền vững trong DB. Reset xóa challenge ngay trong transaction cập nhật password. Đã thử race condition Promise.all và multi-worker: chỉ 1 request đổi thành công. |
| N02: checkout replay sai mục tiêu | **Đã sửa đúng phần backend** | Bảng `Order` thêm cột `request_fingerprint` (`042_checkout_request_fingerprint.sql`). Tính SHA-256 từ bundleId, địa chỉ, người nhận, số điện thoại, phương thức thanh toán, coupon, items và tổng tiền. Replay sai thông tin nhận 409 `IDEMPOTENCY_CONFLICT`. Phát sinh lỗi tính signature ở client khiến mất key khi refresh quote; xem R01. |
| N03: direct checkout vượt budget | **Đã sửa đúng** | Tách `readBundleBudget` tại `bundleBudget.js` dùng chung giữa cart bundle và direct checkout. Direct quote và commit đều đọc profile snapshot từ session, kiểm tra subtotal tiền sách $\le$ budget. Phí ship không bị tính trừ vào ngân sách sách học. Test budget bằng đúng giá sách có phí ship vẫn quote thành công. |
| N04: quote cũ ghi đè trang mới | **Đã sửa đúng** | Dùng hook `useRequestScope(user, bundleId/cart)` và `quoteSequence.current`. Báo giá của trang cũ hoặc coupon gửi trước trả về sau bị bỏ qua hoàn toàn, không ghi đè quote mới hoặc đổi state. |
| N05: đơn mới kẹt spinner | **Đã sửa đúng** | `OrderDetailPage.jsx` áp dụng `useRequestScope`, `loadSequence` ref, AbortController và `actionLoading` guard. Đổi đơn hàng giữa chừng tự reset loading, hủy tác vụ cũ và không làm đơ nút ở đơn mới. |
| N06: analytics giả/đếm lặp | **Đã sửa đúng** | Server tự ghi `SURVEY_COMPLETED` và `RECOMMENDATION_GENERATED` trong transaction tạo session. Client bị từ chối 400 nếu tự gửi 2 event này. Client chỉ gửi `BUNDLE_ACCEPTED` có kiểm tra sở hữu session/bundle khớp với user trong DB, key chuẩn hóa `accept-{bundleId}` chống đếm lặp. |
| N07: fixture script trỏ DB ứng dụng | **Đã sửa đúng** | Tạo `fixture-config.cjs`: từ chối `NODE_ENV === 'production'`, bắt buộc cờ `--confirm-overwrite`, tên DB bắt buộc bắt đầu bằng `studyshelf_fixture_`. Hoàn toàn không nạp `.env` của app mà đòi cấu hình biến môi trường riêng. |
| N08: cài mới thiếu learning data | **Đã sửa đúng** | Thêm CSV `Back-end/seeds/english-books.csv` 32 sách tiếng Anh. Thứ tự compose chuẩn: `mysql` → `migrate` → `seed` → `backend` → `frontend`. Generator `build-learning-seeds.cjs --check` kiểm tra khớp 100% giữa CSV, template và SQL. |

Không yêu cầu làm lại các mục đã xác nhận sửa đúng.

## Những lỗi còn lại và lỗi phát sinh

### R01 — [P1] Chuẩn hóa signature checkout đưa dynamic stock vào key khiến retry sau mất response sinh đơn trùng

**Vị trí:** `my-app/src/pages/OrderPage/OrderPage.jsx:164–177`.

```javascript
const payload = {
    recipient: values.recipient,
    phone: values.phone,
    address: values.address,
    shippingOptionId,
    couponCode,
    paymentMethod: values.paymentMethod,
    expectedQuote: quote,
    bundleId: bundleId || undefined,
};
const signature = JSON.stringify(payload);
if (requestId.current?.scope !== scope || requestId.current?.signature !== signature) {
    requestId.current = { scope, signature, key: createRequestId() };
}
```

Tái hiện: Khách bấm "Đặt hàng" (gửi `requestId = key_1`). Server đã xử lý xong và commit vào DB, kho sách giảm (ví dụ từ 2 xuống 1), nhưng response HTTP bị đứt mạng trên đường truyền về client (lost response after commit). UI báo lỗi mạng và người dùng bấm "Cập nhật báo giá".

Hàm `getQuote` trả về `quote` mới với `subtotal`, `total`, `items` giữ nguyên, nhưng thuộc tính `item.stock` đổi từ 2 thành 1 (do chính đơn hàng trước đó đã giữ kho). Do `expectedQuote: quote` chứa cả `item.stock`, `JSON.stringify(payload)` bị đổi $\rightarrow$ `requestId.current.signature !== signature` trả về `true`!

FE tự động sinh `requestId = key_2` mới. Khách bấm lại "Đặt hàng", request gửi `key_2` thay vì `key_1`. Backend không nhận diện được đây là retry của đơn trước mà tạo đơn hàng thứ hai, trừ kho và tính tiền lần 2.

**Bằng chứng:** Test đối kháng của reviewer và Codex tái hiện thành công:
```javascript
// Test assert requestId reuse on quote refresh after lost-response:
expect(CheckoutService.createCheckout.mock.calls[1][0].requestId)
  .toBe(CheckoutService.createCheckout.mock.calls[0][0].requestId);
// Expected: "c0ffee00-0000-4000-8000-000000000001"
// Received: "c0ffee00-0000-4000-8000-000000000002" -> FAIL
```

**Cần sửa:** Chuẩn hóa chữ ký `signature` ở frontend chỉ dựa trên các trường giao dịch quyết định (tương tự như cách tính `request_fingerprint` ở `checkoutService.js:317–323`), không serialize nguyên cả object `quote` chứa `stock` biến động:
```javascript
const signature = JSON.stringify({
    scopeKey,
    bundleId: bundleId || null,
    recipient: values.recipient,
    phone: values.phone,
    address: values.address,
    shippingOptionId,
    couponCode: couponCode || null,
    paymentMethod: values.paymentMethod,
    totalVnd: quote.totalVnd,
    items: quote.items?.map(it => [it.itemId, it.bookId, it.quantity, it.unitPriceVnd])
});
```

---

### R02 — [P2] Rate limiting OTP mới giới hạn per-user 60s, chưa chặn brute-force/spam IP ở Express route

**Vị trí:** `Back-end/src/services/passwordResetService.js:47–49`, `Back-end/src/routes/authRoutes.js:10`.

`passwordResetService.js` đã giới hạn 60 giây giữa các lần cấp mã và khóa sau 5 lần thử sai cho từng user. Tuy nhiên ở tầng route Express (`/api/auth/forgot-password`), chưa có middleware giới hạn theo địa chỉ IP (như `express-rate-limit`). Kẻ xấu có thể chạy script duyệt danh sách hàng nghìn email khác nhau để làm cạn hạn ngạch Gmail/SMTP hoặc spam thư rác.

**Cần sửa:** Bổ sung `express-rate-limit` (ví dụ 10 req/phút/IP) cho route forgot-password và verify-reset-code.

---

### R03 — [P2] Fixture script cho phép trỏ DB cùng port/instance nếu tên có prefix

**Vị trí:** `Back-end/scripts/fixture-config.cjs:6–8`.

Script đã chặn production và bắt buộc tiền tố `studyshelf_fixture_`. Nhưng vẫn để cổng mặc định `3307` và host cấu hình tự do. Nếu dev tạo database `studyshelf_fixture_test` chung trên instance MySQL dev của app, các lệnh xóa bảng có thể gây nhầm lẫn nếu không cô lập tài khoản MySQL.

**Cần sửa:** Cập nhật tài liệu hướng dẫn bắt buộc chạy script trên container Docker disposable tách biệt.

---

### R04 — [P3] authController vẫn export function rác passwordRecoveryUnavailable

**Vị trí:** `Back-end/src/controllers/authController.js:200–204, 324`.

Hàm `passwordRecoveryUnavailable` từ bản cũ không còn route nào gọi tới nhưng vẫn được export ở cuối tệp.

**Cần sửa:** Dọn sạch export thừa.

---

### R05 — [P3] Lời văn Business Plan còn giữ số lượng sách cũ

**Vị trí:** `docs/report/02-business-plan.md`.

Trong khi `04-implementation.md` và code đã thống nhất 34 sách cũ + 32 ấn bản học liệu (tổng 66 cuốn), một vài đoạn giới thiệu chung ở `02-business-plan.md` vẫn còn nhắc tới con số 96 cuốn.

**Cần sửa:** Đồng bộ câu chữ giữa các tệp báo cáo.

---

## Kết quả kiểm tra tại head c1e4d30

| Kiểm tra | Kết quả |
|---|---|
| FE test có sẵn | **109 pass / 15 suite** (112.5s) |
| Build nguyên head với CI=true | **PASS**, Axios artifact checker PASS |
| BE unit/contract và 20-profile benchmark | **176 pass / 0 fail** (7.46s), P17 1-Opt chạy 1.72s < 3.0s |
| Seed catalog validator (`--check`) | **PASS** (Seed SQL matches CSV and templates) |
| Kiểm tra DDL migration mới | 041 và 042 cú pháp chuẩn, checksum migration cũ giữ nguyên |
| Fuzzing retry / regression test Codex | **1 fail tái hiện R01** (OrderPage xoay requestId khi stock thay đổi sau lost response) |

Chi tiết thực thi:
- Backend: Chạy full test suite gồm cả `twenty-profiles.test.cjs`, `passwordResetService.test.js`, `checkoutService.test.js`, `analytics.test.js`. 176/176 tests xanh.
- Frontend: Chạy Jest `--runInBand` qua 15 file test, bao gồm cả các suite mới chống stale quote và request effect. 109 tests xanh.
- Build: Webpack biên dịch production ra bundle `481.88 kB (main.js)`, check browser bundle xác nhận không còn Axios CJS file URL.
- Test đối kháng Codex: Viết test case mô phỏng network timeout khi đặt đơn, gọi refresh quote khi kho sách giảm $\rightarrow$ Khẳng định lỗi xoay key R01 tồn tại trên code thật.

Worktree cách ly `D:\StudyShelf-review-v4` đã được tháo dỡ sạch sẽ sau khi kiểm tra. Không có commit nào được tạo hay push lên remote.

## Những điểm cải tiến đáng ghi nhận

1. **Kiến trúc Challenge CSDL mẫu mực (`passwordResetService.js`):**
   - Lưu challenge trong MySQL, băm OTP bằng HMAC-SHA256 với secret của máy chủ, không lưu OTP thô.
   - Cơ chế khóa hàng `FOR UPDATE` bảo đảm mọi thao tác (tạo mã, kiểm tra mã, đổi mật khẩu) được tuần tự hóa, an toàn ngay cả khi chạy nhiều tiến trình worker.
   - Tự động hủy challenge ngay khi đổi mật khẩu thành công.
2. **Cơ chế Request Fingerprint phía Backend (`checkoutService.js`):**
   - SHA-256 fingerprint gắn với đơn hàng giải quyết dứt điểm vấn đề tái sử dụng Idempotency Key cho đơn hàng khác.
3. **Hook `useRequestScope` ở Frontend:**
   - Quản lý đồng bộ vòng đời async request theo user/token/target, ngăn chặn triệt để tình trạng stale quote và race condition khi người dùng chuyển trang nhanh.
4. **Chuẩn hóa Ngân sách (`bundleBudget.js`):**
   - Đọc trực tiếp snapshot hồ sơ, bảo đảm phí vận chuyển không bị trừ nhầm vào ngân sách sách học của học viên.
5. **Bảo toàn dữ liệu phân tích (`analyticsController.js`):**
   - Chặn đứng hoàn toàn việc client tự gửi sự kiện giả tạo, bảo đảm độ tin cậy số liệu phễu chuyển đổi.

## Comment có thể gửi Bảo

Đã review lại head `c1e4d30` cùng Codex. Ghi nhận Bảo đã xử lý rất tốt và triệt để 8 finding N01–N08:
- Password reset challenge lưu DB có lock `FOR UPDATE`, băm HMAC OTP, đếm số lần thử và cooldown 60s chuẩn.
- Checkout fingerprint backend chặn đúng việc dùng lại key cho giỏ/combo/địa chỉ khác.
- Đã tách `bundleBudget.js`, direct checkout kiểm tra đúng budget sách và không tính nhầm tiền ship.
- Hook `useRequestScope` giải quyết sạch stale quote và kẹt spinner ở OrderPage / OrderDetailPage / BundlePage.
- Analytics đã chặn client fake event, server tự ghi nhận trong transaction.
- Script fixture đã có `fixture-config.cjs` chặn production; seed learning 32 sách tiếng Anh đóng gói compose chuẩn.
- 176 test backend và 109 test frontend đều pass; build CI=true sạch sẽ.

**Chưa đồng ý merge**, còn **01 lỗi logic High (R01)** cần sửa:
- Tại `OrderPage.jsx:164–177`: Object dùng để tính `signature` của `requestId` đang serialize cả `quote` (có chứa `item.stock`). Khi gặp sự cố mạng lost-response-after-commit, khách cập nhật lại báo giá thì `item.stock` giảm (do đơn trước đã trừ kho), dẫn tới `signature` bị đổi và FE tự sinh `requestId` mới. Khi bấm đặt lại, server sẽ tạo thêm đơn hàng thứ 2 thay vì trả lại đơn cũ. Cần chuẩn hóa `signature` ở FE chỉ lấy các trường cố định (recipient, phone, address, items `[bookId, qty, price]`, totalVnd), bỏ qua `stock` động.

Nhờ Bảo sửa nốt điểm R01 này để nghiệm thu hoàn tất PR #11.
