# PR #11 — review bản sửa c009143

Ngày: 09/11/2026. **Kết luận: REQUEST CHANGES — bản sửa chưa đủ để merge.**

PR: https://github.com/giabao182/StudyShelf-English/pull/11

- Bản đã review trước: `b93045deae73646c6b987fe6f29a7a82995fe811`.
- Sau đó có **hai commit**: `d4f5fae` sửa unused route import, rồi
  `c00914310173c507ea7045c410f14dd5ed1cc584` sửa tổng hợp.
- So với bản cũ: 25 file thay đổi; gồm cả bản review cũ được chép vào repository.
- Đã fetch lại trước lúc kết luận: PR vẫn ở `c009143`.
- Worktree riêng `review-pr11-v2`, branch `review/pr11-c009143`; checkout chính
  và worktree review b93045d không bị sửa source sản phẩm. Không commit/push/merge.
- Review code lấy qua Git; không có bằng chứng đã đọc phản hồi/thảo luận private
  trên trang GitHub. Không tự đăng comment hoặc approve.
- Bỏ qua hai ghi chú từ khóa trong PDF theo yêu cầu đã chốt của Bảo; chúng không
  nằm trong tiêu chí hoặc yêu cầu sửa ở bản review này.

## Đối chiếu từng finding cũ

| Mục cũ | Kết quả review lại | Căn cứ / việc còn lại |
|---|---|---|
| F01: public inbox/OTP hint | **Đã đóng lỗ hổng lộ bí mật đã báo** | Route recent-emails và handler đã bỏ; hint không còn trong response; OTP/link không còn lưu trong mail log. Thiếu SMTP vẫn trả success mô phỏng, xem ghi chú cấu hình bên dưới. |
| F02: analytics thiếu quyền admin | **Đã sửa đúng** | Cả funnel/dashboard có verifyToken + checkAdmin; checkAdmin đọc role từ DB, fixture buyer nhận 403. |
| F03: sai property tiên quyết | **Đã sửa đúng** | Đọc Prerequisite_book_ID; probe production loadCatalog giữ BOK001 đúng, không còn undefined. |
| F04: Buy now không nối checkout | **Đã sửa lỗi nối luồng chính** | Nay add bundle qua CartService trước khi navigate; test nối OrderPage thật qua. Có vấn đề retry/navigation mới ở R02/R03. Đây là checkout cả giỏ hiện hành, không phải direct checkout riêng combo. |
| F05: response combo cũ ghi đè | **Mới sửa một phần** | Mutation có AbortSignal và bị hủy khi đổi URL; ca ghi đè A→B trước đây nay qua. Busy state không reset, Buy now/add-cart chưa cùng cơ chế, session chưa nằm trong scope; R01/R02. |
| F06: reset chép snapshot cũ | **Đã sửa đúng phần đã báo** | Evaluate trước ghi; invalid trả 409 và không ghi; valid CURRENT dùng giá/phút/score mới, INITIAL giữ nguyên. Probe giá tăng trong/ngoài budget qua. Chưa chạy SQL concurrency thật. |
| F07: CI build fail | **Đã sửa và kiểm chứng** | Import thừa bỏ ở d4f5fae; CI=true build và Axios artifact check đều qua. |
| F08: rich-data script phá dữ liệu | **Mới sửa một phần** | Có opt-in flag; order/payment tìm lại bằng key riêng, không còn lấy order gần nhất. Vẫn dùng DB .env thật, sửa toàn bảng và không transaction/idempotence; R06. |
| F09: edit tự thêm tiên quyết | **Đã sửa đúng hành vi edit** | autoResolve=false khi edit; thiếu parent trả MISSING_PREREQUISITE, generation vẫn đóng tiên quyết. Test mới của Phong và probe reviewer qua. Phải cập nhật P09 cho đúng mode; R05. |
| F10: edit rỗng/NONE gây DB error | **Đã sửa các ca đã báo** | Chặn mảng rỗng/input sai trước kết nối DB; chặn evaluated NONE trước ghi. Probe empty/undefined/string/null qua. |
| F11: reset token dùng lại | **Mới sửa một phần** | Dùng lại tuần tự trong cùng process bị chặn, alias OTP được xóa. Concurrent/restart vẫn qua; R04. |
| F12: tin client purchase/owner | **Mới sửa một phần** | PURCHASE_COMPLETED bị từ chối, bundle ngoại lai bị 403. Fake generation với session tùy ý nhưng không bundle vẫn được INSERT; key vẫn đổi theo lần gửi; R07. |
| F13: Docker/accounts/install | **Mới sửa một phần** | Đã sửa profile và demo accounts. Hướng dẫn report vẫn thiếu tạo env/JWT và mô tả sai migrate/seed; R08. |
| F14: tài liệu sai implementation | **Mới sửa một phần** | Đã đổi trọng số, threshold 15, runtime và ghi TOEIC roadmap ở một số đoạn. Vẫn hứa giảm 10% chưa có code và một số công thức/khẳng định sai; R09. |
| F15: tài chính sai tổng/phễu | **Đã sửa đúng các lỗi số học chính** | Tổng revenue 1.824.150, gross profit 583.728 (nghìn VND), phễu 1,89%; đã phân định hai kịch bản BEP. Còn AOV/tỷ suất nhỏ cần đồng bộ ở R09. |
| F16: checklist nhận 100% khi chưa xuất bản | **Đã sửa trạng thái media đúng hướng** | PDF/slide/video chuyển Draft/Ready to Export/Record. Checklist test vẫn khẳng định 21/21 dù P09 hiện fail; xem R05. |

Không yêu cầu làm lại những mục đã xác nhận sửa đúng. Lỗi rounding từ PR #5 cũng
đã sửa ở bản cũ của PR #11 và không được mở lại trong vòng này.

## Những lỗi còn lại và lỗi phát sinh

### R01 — [P1] Hủy mutation khi đổi URL khiến combo mới kẹt busy

**Vị trí:** `my-app/src/pages/BundlePage/BundlePage.jsx:61–68,109–111,152–154,183–185`.

Tái hiện: mở A → xóa/đổi sách nhưng request đang pending → mở B → GET B thành công.
Cleanup abort mutation A. finally A chỉ setIsBusy(false) nếu **chưa abort**; effect
khởi tạo B không reset busy nên isBusy của A giữ true mãi. Nút mua/thêm giỏ/đổi
sách của B tiếp tục disabled/“Đang xử lý...” dù không còn tác vụ nào đang chạy.

**Bằng chứng:** regression reviewer này fail trên component thật, deferred API.
Ca cũ response A ghi đè B nay pass; vì vậy không nói Phong chưa sửa gì ở F05.

**Cần sửa:** reset busy/notice/modal theo scope bundle + session khi scope đổi,
và để cleanup/finally chỉ tác động đúng scope của mình. Thêm test đổi URL khi
mutation pending: response A bị bỏ và B tương tác được ngay sau khi load xong.

Ghi chú scope phiên: fetchBundle vẫn chỉ phụ thuộc bundleId, không phụ thuộc
user/token; fixture đổi Redux trực tiếp vẫn hiện A dưới tài khoản B. App đầy đủ
có thể unmount trong loadSession nên không coi fixture trực tiếp là bằng chứng
chắc chắn của mọi đường login/logout. Khi sửa scope nên xử lý cả identity/token.

### R02 — [P1] Buy now cũ vẫn navigate sau khi người dùng đã chuyển combo

**Vị trí:** `BundlePage.jsx:219–245`; add-to-cart thường ở `190–215` cũng chưa có
kiểm tra request scope sau await.

Tái hiện: Buy now A đang chờ addBundleToCart → mở B và xem B → response A về.
Handler không bị cleanup abort và không kiểm tra scope hiện hành, vẫn ghi analytics
và navigate('/orders'), kéo người dùng ra khỏi trang B. Các guard mới chỉ áp dụng
update/reset nên không bảo vệ luồng mua này.

**Bằng chứng:** test deferred addBundle A, navigate B, resolve A → thấy Checkout
thay cho B; regression FAIL. Không gọi server hoặc tạo đơn thật.

**Cần sửa:** cùng quy tắc scope cho GET/update/reset/add-cart/buy-now; trước khi
setState, ghi event hay navigate phải chắc request vẫn thuộc bundle/session hiện
hành. Không giả định abort HTTP làm rollback phần ghi đã commit ở server.

### R03 — [P1] Retry Buy now sau mất response có thể cộng combo hai lần

**Vị trí:** `BundlePage.jsx:226–229`, `my-app/src/Services/CartService.js:41–44`.

Buy now truyền mỗi bundleId string; CartService tự sinh UUID mới mỗi lần gọi.
Nếu server đã add combo thành công nhưng response bị mất, UI báo lỗi và cho thử
lại. Lần sau dùng requestId khác, nên Cart_Bundle_Request không nhận đây là retry;
nó thực hiện add một lần nữa, tăng số lượng hoặc gặp lỗi tồn kho mới.

**Bằng chứng:** regression dùng BundlePage và CartService thật, mock HTTP transport
thất bại lần đầu và thành công lần sau. Hai payload HTTP có requestId khác nhau,
assert reuse key FAIL. DB service đang dedup theo User_ID+Request_ID, không theo
bundleId; vì vậy cơ chế idempotence của Khôi không thể bảo vệ caller hiện tại.

**Cần sửa:** lưu requestId theo một hành động mua/thêm giỏ bằng ref/state, giữ lại
trong retry có kết quả chưa rõ; chỉ xoay key sau kết quả chắc chắn hoặc hành động
mới. Áp dụng cả nút add-to-cart thường. Thêm regression network lost-after-commit.

### R04 — [P1] Chống replay reset token chưa nguyên tử và không bền qua restart

**Vị trí:** `Back-end/src/controllers/authController.js:10–25,344–369`.

Map consumedResetTokens giúp chặn lần dùng lại tuần tự trong một process, nhưng
isTokenConsumed chạy **trước** await bcrypt.hash/UPDATE còn markTokenConsumed
chạy **sau** UPDATE. Hai request đồng thời cùng qua check và đều đổi mật khẩu.
Map trong RAM cũng mất khi restart và không chia sẻ giữa worker/replica, trong
khi JWT vẫn valid. Không có ràng buộc JWT với challenge hiện hành của tài khoản.

**Đã kiểm chứng bằng production controller, SQL/mail fixture:**
- Lần thứ hai tuần tự trong cùng instance: 400 — phần sửa này đúng.
- Promise.all hai reset cùng token: **hai response 200, hai UPDATE**.
- Token vừa consumed được gửi tới controller instance mới: **200 và UPDATE**.

**Cần sửa:** challenge/nonce một lần dùng lưu bền và claim/consume nguyên tử trong
transaction, có hiệu lực giữa worker/restart. Không chỉ chuyển Map check sang một
vị trí khác rồi vẫn để race qua await. Giới hạn gửi/thử OTP và vô hiệu challenge cũ
vẫn chưa thấy trong code. Bản sửa hiện đã đóng public inbox — không còn báo lỗ hổng
lộ token F01 như ở head b93045d.

### R05 — [P2] Benchmark P09 bị regression và npm test không thu thập nó

**Vị trí:** `Back-end/tests/recommendation/twenty-profiles.test.cjs:250–252`,
`Back-end/scripts/run-tests.js:6–14`.

Sau khi evaluateBundle mặc định chuyển sang edit mode, P09 vẫn gọi với ['CYC1']
trong cycle CYC1↔CYC2. Theo edit mode, node ngoài lựa chọn là missing prerequisite;
test lại đòi PREREQUISITE_CYCLE/BOOK_INELIGIBLE và hiện **FAIL**. Điều này không
chứng minh generation đã mất khả năng phát hiện cycle; test đang dùng sai mode
cho ý định của nó sau thay đổi API.

Chạy thêm suite 20-profile rõ ràng cùng các unit/contract: **141 pass, 2 fail**;
hai failure là P09 và parent test suite, không phải hai bug độc lập. Runner npm
test mặc định không thu thập tests/recommendation nên CI mặc định có thể bỏ sót.
Checklist/slide ghi 21/21 pass không còn đúng trên head hiện tại.

**Cần sửa:** cho test cycle dùng generation/autoResolve=true hoặc explicit closed
selection [CYC1,CYC2], và giữ test missing-prerequisite riêng cho edit. Thêm suite
vào runner/CI, không nới assert để che việc đã không còn test cycle đúng mục tiêu.

### R06 — [P1] Rich-data script có guard nhưng vẫn không an toàn cho DB ứng dụng

**Vị trí:** `Back-end/scripts/populate_rich_data.js:6–12,55–57,607,699–707`.

Đã sửa đúng hai phần: mặc định không chạy nếu chưa opt in; order/payment lấy lại
bằng key vừa tạo, không còn lấy order/payment gần nhất. Tuy nhiên bật flag vẫn
trỏ DB từ .env, cập nhật mọi giá/tồn kho, rewrite metadata, sửa các đơn cũ; không
transaction và không allowlist fixture. Các seed keys sinh UUID mới từng lần nên
không làm seed lặp trở thành idempotent.

**Đánh giá:** guard giảm rủi ro chạy nhầm, nhưng chưa đáp ứng yêu cầu seed bảo toàn
dữ liệu đã chốt ở F08/PHONG-05. Nếu giữ script overwrite chủ đích, cần tách nó khỏi
seed dùng cho app/deploy, chỉ nhận DB disposable đã xác minh, có hướng dẫn rõ rằng
nó phá dữ liệu và không dùng làm chứng cứ doanh thu thực.

Không chạy script hoặc thử cờ overwrite trên database. Finding dựa trên SQL và
luồng cấu hình còn nguyên trong diff.

### R07 — [P2] Analytics mới kiểm tra bundle, chưa kiểm tra generation/session thật

**Vị trí:** `Back-end/src/controllers/analyticsController.js:19–43`,
`my-app/src/Services/AnalyticsService.js:9–11`.

Đã chặn PURCHASE_COMPLETED từ client và bundle ngoại lai khi bundleId có mặt.
Nhưng client gửi RECOMMENDATION_GENERATED + sessionId tùy ý, bỏ bundleId vẫn được
INSERT/200, không kiểm tra session thuộc user hoặc action đã thực sự thành công.
Funnel dùng count các event này để tính conversion, nên còn bị thổi số generation.
UUID/time-random key mỗi lần gửi cũng không dedup cùng hành động retry.

**Probe xác nhận:** session không tồn tại, không bundle, event generation → 200 và
INSERT trên controller thật với fixture SQL. Purchase giả → 400; foreign bundle
→403, hai phần sửa này được ghi nhận là đúng.

**Cần sửa:** event generation/acceptance gắn với hành động/session thực phía server,
owner đúng và key ổn định. Không nói event giả tự đổi doanh thu Order_Detail; query
revenue từ order vẫn là nguồn riêng.

### R08 — [P2] Hướng dẫn clean install vẫn thiếu env/JWT và sai vai trò seed

**Vị trí:** `docs/report/04-implementation.md:156–180`, report tổng phần cài đặt.

Đã đổi đúng --profile app và demo accounts. Nhưng clone xong vẫn chạy Compose ngay,
trong khi ba app services require Back-end/.env và backend từ chối JWT placeholder.
Người cài mới chưa có file đó. Dòng npm run migrate vẫn nói nạp dữ liệu chuẩn,
trong khi learning seed nằm ngoài migration runner.

**Cần sửa:** dẫn rõ tới hoặc chép chính xác bước cấu hình trong
docs/deployment/install.md: tạo env, secret riêng, migrate, rồi seed theo quy trình
được duyệt. Không xác nhận clean-install pass khi chưa thử trên môi trường sạch.
Đã có hướng dẫn đúng trong repository nên không cần viết một quy trình mới khác.

### R09 — [P2] Báo cáo đã sửa nhiều số nhưng vẫn còn lệch implementation

Phần đã sửa đúng: tổng năm revenue/gross, phễu 1,89%, phân định kịch bản BEP,
ngưỡng 15 và runtime 210/678ms thay cho 14,2ms ở một số bản ghép.

Các phần chưa sửa đủ:
- Vẫn hứa “combo giảm 10%” trong business-plan, BMC/report tổng và slide; code
  pricing chỉ cộng giá hiện tại + coupon, chưa có chiết khấu bundle tự động.
- Công thức mới chỉ 0.35T+... có miền 0..1 nếu thành phần 0..1, nhưng UI/code score
  là 0..100. Thiếu nhân 100 và quy tắc round; ghi rõ như contract gốc.
- Tài liệu vẫn ghi CORE_TEXTBOOK dù taxonomy dùng COURSEBOOK; R là stage match,
  không phải role bonus như câu giải thích hiện tại.
- Exhaustive được mô tả duyệt toàn bộ 2^K−1 tập, code thực duyệt kích thước 1..6,
  sau đó kiểm tra closure. Nên mô tả đúng thay vì phóng đại SLA/khả năng.
- Sau khi sửa doanh thu thành 1.824.150.000, net margin 152.078.000/revenue ≈
  **8,34%**, làm tròn 1 chữ số là 8,3%, không phải 8,4%. AOV có trọng số từ tổng
  revenue / 4.980 orders ≈ **366.295 VND**, không phải 362.000 nếu cột đó là số
  suy ra từ cùng bảng. Có thể giữ 362.000 làm giả định khác nhưng phải ghi rõ.
- Checklist đã đổi media sang Draft đúng, nhưng vẫn ghi benchmark 21/21 khi P09
  đang fail; cần cập nhật sau khi chạy lại R05, không dựa vào log head cũ.

Đây là kiểm tra số học và đối chiếu tài liệu/code, chưa xác minh chi phí thị trường
hoặc đưa kết luận pháp lý về dự án.

## Kết quả kiểm tra tại head c009143

| Kiểm tra | Kết quả |
|---|---|
| FE test có sẵn | **94 pass / 14 suite** |
| Build nguyên head với CI=true | **PASS**, Axios artifact checker PASS; còn cảnh báo dữ liệu browser cũ |
| BE unit/contract và gọi thêm twenty-profiles, chặn live DB | **141 pass / 2 fail**: P09 và parent suite |
| 6 regression FE reviewer | **2 pass / 4 fail** |
| Probe backend production functions bằng fixtures | Xác nhận F01/F02/F03/F06/F09/F10 đã sửa, F11/F12 còn thiếu |

Chi tiết 6 test FE reviewer:
1. Buy now nối checkout thật và add combo trước: **PASS**.
2. Đổi identity trực tiếp không được hiện private bundle cũ: **FAIL** (harness
   scope trực tiếp; không quy mọi login/logout thực tế thành cùng failure).
3. Mutation A không ghi đè B sau đổi route: **PASS**.
4. Sau abort mutation, B hết busy và tương tác được: **FAIL**.
5. Buy now A trả chậm không điều hướng khỏi B: **FAIL**.
6. Retry sau lost response giữ requestId: **FAIL**, actual CartService tạo hai key khác.

Probe backend chạy actual code với query/mail stub, không tự sửa implementation
để test qua. Reset valid/invalid và guard role đều có assertion. Test concurrency
token dùng Promise.all để đi qua await thật, mọi UPDATE chỉ là fixture.

Backend lượt này không chạy app.test.js vì nó mở HTTP listener; không gọi kết quả
này là toàn bộ npm test hoặc MySQL integration pass. Database pool được preload
chặn mọi query/kết nối thật; dùng dependencies đã cài qua junction.

Không khởi động FE/BE/Docker, không chạy migration/live seed, không gửi SMTP, không
gọi deployment. Chưa kiểm tra MySQL locks/transaction thật, browser thật, clean
install trên máy khác hoặc SMTP delivery. Không tuyên bố các mục đó đã nghiệm thu.

Artifact reviewer:
- `.tools/review-pr11/v2-probes.cjs` — assertions xác minh backend fixes và lỗi còn.
- `.tools/review-pr11-v2-backend.log` — backend + benchmark.
- `.tools/review-pr11-v2-frontend.log` — 94 tests.
- `.tools/review-pr11-v2-build.log` — build CI=true.
- `.tools/review-pr11-v2-probes-fe.log` — 6 regression reviewer.
- `review-pr11-v2/my-app/src/__review__/pr11-v2.test.jsx` — test chưa track,
  chỉ ở worktree review, không nằm trong commit của Phong.

## Comment có thể gửi Phong

Đã review lại head c009143. Ghi nhận đã sửa đúng: public inbox/OTP hint, quyền
admin analytics, mapping tiên quyết, reset CURRENT theo giá hiện hành, edit không
tự thêm prerequisite, input rỗng/NONE, build CI=true và các tổng tài chính chính.
Buy now cũng đã add bundle trước khi vào checkout.

**Chưa đồng ý merge**, còn các điểm cần sửa:
1. Mutation bị abort khi đổi URL nhưng isBusy không reset; combo mới kẹt nút.
2. Buy now/add-cart chưa có scope guard: request A trả chậm vẫn navigate khỏi B.
3. Retry Buy now sau mất response sinh requestId mới, có thể cộng combo hai lần.
4. Reset token chỉ chống replay tuần tự trong RAM; hai reset đồng thời cùng token
   vẫn 200/UPDATE hai lần, restart/worker khác cũng chấp nhận lại token đã dùng.
5. P09 trong twenty-profiles đang FAIL sau đổi evaluateBundle sang edit mode;
   sửa test đúng mục tiêu cycle và đưa suite này vào runner/CI, không bỏ qua.
6. Rich-data script mới có opt-in, vẫn rewrite DB .env thật không transaction/
   idempotence/fixture allowlist. Tách nó khỏi seed bảo toàn dữ liệu của ứng dụng.
7. Generation analytics không có bundle vẫn nhận session tùy ý; cần gắn owner/
   action thực và key ổn định. Purchase giả và foreign bundle đã được chặn đúng.

Tài liệu: clean-install vẫn thiếu env/JWT; còn hứa giảm 10% chưa có code, công
thức score thiếu x100, mô tả exhaustive/role và một số tỷ suất/AOV cần đồng bộ.

Kết quả: 94 FE có sẵn và CI=true build qua; backend+benchmark 141 pass/2 fail
(P09 + parent); regression FE bổ sung 2 pass/4 fail. Các lỗi trên có fixture tái
hiện; chưa chạy DB/browser/SMTP thật. Nhờ sửa và bổ sung regression trước review lại.
