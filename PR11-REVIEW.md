# Review PR #11 — StudyShelf English

Ngày review: 08/11/2026. **Kết luận: REQUEST CHANGES — chưa merge.**

- PR: https://github.com/giabao182/StudyShelf-English/pull/11
- Head: `b93045deae73646c6b987fe6f29a7a82995fe811`.
- Base main: `2f5371ad94a4e1262cc14ade46c953bf4c7dc6bd`.
- Phạm vi diff: 90 file, 9.974 dòng thêm / 313 dòng xóa. Review cả code, test,
  migration, dữ liệu, báo cáo, slide, checklist và điểm nối với commerce trên main.
- Worktree riêng: `.review-pr11`, nhánh `review/pr11-b93045d`. Không sửa source
  sản phẩm, không commit/push/merge; checkout chính vẫn ở main như lúc bắt đầu.
- Đọc được code qua Git fetch; **chưa đọc được mô tả/thảo luận/review trên GitHub**
  vì trang private/API chưa truy cập được và plugin GitHub chưa kết nối.
- Đối chiếu đề CO3027 HK261 đã trích toàn bộ 4 trang, WORK-BREAKDOWN và API/rules
  contracts. File `Downloads/idead.md` không còn ở đường dẫn cũ; dùng kế hoạch/
  contract đã chốt trong repo để đối chiếu ý tưởng, không giả định đã đọc lại file đó.

P0: cần xử lý ngay trước khi cho truy cập bên ngoài. P1: cần sửa trước merge.
P2: lỗi chức năng/tài liệu cần sửa để nghiệm thu đúng phạm vi dự án.

## Các finding theo mức độ ảnh hưởng

### F01 — [P0] Public endpoint làm lộ OTP và reset token, cho phép chiếm tài khoản

**Vị trí:** `Back-end/src/routes/authRoutes.js:16`,
`Back-end/src/services/emailService.js:109`, `authController.js:384`.

`GET /api/support/recent-emails` không có middleware xác thực/phân quyền hay điều
kiện môi trường. Mail service lưu `to`, `otp`, `resetLink` cả khi Gmail/SMTP thật
đã được cấu hình. Bất kỳ ai gọi endpoint đều đọc được dữ liệu khôi phục của 20
email gần nhất; không cần sở hữu hộp thư. Token/link này được `/reset-password`
chấp nhận. Khi không có SMTP, `/forgot-password` còn trả thẳng `otpHint` cho caller.

**Đã kiểm chứng:** gọi controller và mail service thật với SQL/SMTP fixture,
đặt biến môi trường giả lập cấu hình Gmail có mặt. Response forgot không có hint
nhưng recent-emails vẫn lộ OTP/token; token dùng để đi qua reset thành công.
Không gửi email hay sửa tài khoản thật, không in token ra log review.

**Cần sửa:** bỏ public inbox và hint khỏi app dùng chung/deploy. Không biến thiếu
SMTP thành cơ chế khôi phục không cần sở hữu email; báo unavailable khi chưa cấu
hình. Nếu cần inbox demo, tách hẳn fixture test, không mount trong app production.
Thêm regression xác nhận user/guest không đọc được bí mật reset, kể cả có SMTP.

### F02 — [P1] Buyer đọc được dashboard toàn hệ thống và email khách hàng khác

**Vị trí:** `Back-end/src/routes/analyticsRoutes.js:10–13`,
`analyticsController.js:211–225,277–285`.

Hai GET analytics chỉ dùng `verifyToken`. Handler dashboard query toàn bộ Order,
Buyer/User và trả `recentOrders` gồm customerName/email/orderId/amount. Ẩn tab admin
ở FE không bảo vệ API. Một buyer bình thường có thể đọc doanh số toàn cửa hàng và
thông tin khách hàng khác qua cùng endpoint.

**Đã kiểm chứng:** kiểm tra router không có guard quyền; gọi handler với buyer
fixture trả 200 và email của khách hàng khác trong fixture SQL.

**Cần sửa:** gắn middleware kiểm tra quyền từ DB như các route quản trị hiện có;
nếu muốn KPI cá nhân thì endpoint riêng, query có owner scope. Thêm test 401/403
cho guest/buyer và 200 cho vai trò được cấp quyền.

### F03 — [P1] Đọc sai tên thuộc tính tiên quyết, loại nhầm sách có phụ thuộc

**Vị trí:** `Back-end/src/models/bundleModel.js:54`.

SQL SELECT `Prerequisite_book_ID`, schema 030 cũng khai báo như vậy, nhưng JS đọc
`row.Prerequisite_Book_ID`. Object key JS phân biệt hoa/thường, nên quan hệ thật
trở thành `[undefined]`. `metadataValid` từ chối metadata đó; sách có tiên quyết
bị loại trước khi tính closure. Kết quả có thể mất sách cần thiết hoặc trả NONE
sai. Đây là lỗi mapping, không phải khẳng định code bỏ qua tiên quyết để chọn sách.

**Đã kiểm chứng:** truyền hàng đúng tên cột SQL vào `loadCatalog` thật, quan sát
`prerequisiteBookIds: [undefined]` và dependent không còn trong candidates. Test
thuật toán đang tạo sẵn BookDTO nên không phát hiện lớp mapping này.

**Cần sửa:** đọc đúng property hoặc dùng SQL alias nhất quán; thêm test model/DB
cho sách có tiên quyết, gồm missing/cycle/completed stop qua luồng generate thật.

### F04 — [P1] “Mua ngay” combo đưa tới checkout của giỏ hàng khác

**Vị trí:** `my-app/src/pages/BundlePage/BundlePage.jsx:182–203`.

Handler không thêm combo vào giỏ, chỉ navigate `/orders` với `directItems`,
`checkoutBookIds`, `bundleId`. `OrderPage` trên main/head không đọc location.state,
vẫn gọi `CartService.getCart` và quote/checkout cho giỏ hàng hiện tại.

Nếu giỏ trống, khách không mua được combo. Nếu giỏ đang có sản phẩm khác, checkout
hiển thị và có thể đặt các sản phẩm khác đó. Test PR thay route `/orders` bằng
`OrdersDestination`, chỉ kiểm tra state gửi đi nên bỏ sót lỗi giữa hai module.

**Đã kiểm chứng:** test reviewer nối BundlePage → **OrderPage thật**, mock API,
giỏ có BOK099 còn combo là BOK001/BOK002. Bấm Mua ngay hiển thị BOK099; regression
FAIL. Không tạo đơn thật.

**Cần sửa:** chọn một hợp đồng tích hợp đúng với commerce của Khôi: thêm bundle
nguyên tử vào giỏ với requestId rồi vào checkout, hoặc xây direct checkout có
validation/báo giá/đặt hàng phía server. Không tin giá từ location.state.

### F05 — [P1] Response sửa bundle cũ ghi đè bundle mới sau khi đổi URL

**Vị trí:** `my-app/src/pages/BundlePage/BundlePage.jsx:38–61,74–94,109–148`.

`reqSeqRef` chỉ tăng khi có thao tác sửa/reset. Nó không được vô hiệu hóa theo
bundleId/session/unmount. Khi request sửa bundle A đang chờ, người dùng mở B;
GET B xong nhưng response update A về sau vẫn cùng seq và `setBundle(A)` ngay
dưới URL B. Nút mua/thêm giỏ dùng bundleId B trong khi dữ liệu đang hiển thị là A.

**Đã kiểm chứng:** test deferred update A → chuyển route B → GET B về → resolve A;
UI bị thay thành A. Test khác đổi Redux trực tiếp sang tài khoản B vẫn thấy bundle
A do fetch không phụ thuộc phiên. Ca đổi tài khoản dùng harness trực tiếp; app
có thể unmount trong giai đoạn loadSession, nên bằng chứng chặn chính là đổi URL.

**Cần sửa:** gắn request với bundleId + identity/token, tăng generation/abort khi
đổi scope/cleanup và kiểm tra store hiện hành sau await. Áp dụng cả GET, đổi/xóa,
reset, add cart và modal alternatives. Test điều hướng khi request mutation pending.

### F06 — [P1] Reset chép snapshot cũ, không chặn combo hiện tại invalid

**Vị trí:** `Back-end/src/models/bundleModel.js:219–255`.

Reset xóa CURRENT rồi chép nguyên giá/phút/score cũ từ INITIAL, sau đó mới evaluate
catalog hiện tại. Không kiểm tra `initialEval.valid` trước UPDATE Bundle.Status.
Khi giá mới vượt budget, sách hết hàng/ẩn hoặc metadata không còn hợp lệ, status
INVALID được gửi vào cột ENUM chỉ cho COMPLETE/PARTIAL → lỗi DB/500/rollback.
Khi giá đổi nhưng còn hợp lệ, Summary dùng giá mới còn CURRENT giữ giá cũ, gây
hiển thị không nhất quán và `PRICE_CHANGED` khi thêm giỏ.

**Đã kiểm chứng:** model thật với query fixture: INITIAL 100k, giá hiện tại 250k,
budget 200k. Hàm chèn lại snapshot 100k và cố ghi status INVALID. Fixture mô phỏng
đúng constraint trong migration; chưa chạy MySQL thật để gọi đó là log SQL runtime.

**Cần sửa:** lấy ID INITIAL, evaluate theo giá/kho/metadata hiện hành trước mọi
mutation. Invalid trả lỗi nghiệp vụ 409/422, giữ CURRENT cũ. Valid ghi CURRENT bằng
kết quả evaluate mới; INITIAL vẫn bất biến.

### F07 — [P1] CI production build thất bại vì import thừa

**Vị trí:** `my-app/src/Routes/index.js:23`.

PR chuyển sang import trực tiếp learning/bundle pages nhưng giữ `IntegrationPage`
không còn dùng. Build với CI=true thất bại `no-unused-vars`. Workflow frontend
hiện chạy npm run build trên GitHub Actions, nơi CI=true.

**Đã kiểm chứng:** chạy build nguyên head, không sửa/tắt lint:
`Treating warnings as errors ... IntegrationPage is defined but never used`.

**Cần sửa:** bỏ import thừa rồi chạy build CI=true và checker Axios; không tắt rule
hoặc đặt CI=false trong pipeline để che lỗi.

### F08 — [P1] Script “rich data” ghi đè dữ liệu ứng dụng, không có giới hạn fixture

**Vị trí:** `Back-end/scripts/populate_rich_data.js:2–5,48–50,450–463,600,643–644,708`.

Script nạp `.env` thật và tự gọi main. Nó làm tròn **mọi giá sách**, tăng mọi tồn
kho thêm 100, sửa/hiện lại các ISBN đã có, xóa quan hệ/metadata và sửa cả các đơn
hàng cũ. Không transaction cho toàn bộ, không DB allowlist, không yêu cầu opt-in.
Chạy lặp tiếp tục thay dữ liệu và thêm đơn/bundle. Trái nguyên tắc giữ dữ liệu cũ
và seed lặp không nhân đôi đã chốt trong PHONG-05.

Việc lấy order vừa tạo bằng `ORDER BY Order_date DESC LIMIT 1` cũng sai khi ngày
đơn mới được random lùi vào quá khứ: có thể lấy đơn khác của cùng buyer rồi ghi
details/payment vào đó. Phải xác định bằng idempotency key/định danh insert riêng.

**Bằng chứng:** đọc toàn script và SQL/luồng gọi. **Không chạy script này** vì nó
ghi đè DB ứng dụng. Đây không phải migration tự chạy khi deploy; nguy cơ xuất hiện
khi thành viên làm theo ý định “populate dữ liệu demo”.

**Cần sửa:** tách fixture DB có allowlist bắt buộc, dùng transaction, identity ổn
định, giữ giá/kho/đơn đã có và đánh dấu dữ liệu demo. Không quảng bá đơn sinh ngẫu
nhiên là doanh thu thực tế.

### F09 — [P2] Xóa/thay sách âm thầm thêm lại tiên quyết ngoài lựa chọn

**Vị trí:** `Back-end/src/services/recommendation/evaluateBundle.js:17`.

Luồng edit sử dụng closure tự thêm tiên quyết giống generation. Với CURRENT [A,B],
B cần A, người dùng gửi [B] để xóa A → server trả valid/COMPLETE và [A,B] trở lại.
UI báo “Đã xóa sách” dù A chưa bị xóa. PHONG-13 yêu cầu không âm thầm thêm ngoài
lựa chọn, còn PHONG-17 yêu cầu phát hiện việc bỏ tiên quyết.

**Đã kiểm chứng:** gọi evaluate thật trên catalog hợp lệ, [B] được đổi thành [A,B].

**Cần sửa:** tách generation closure và explicit selection evaluation. Edit thiếu
tiên quyết phải trả violation, hoặc trả preview minh bạch sách bổ sung và yêu cầu
xác nhận. FE hiện gọi PUT trực tiếp, không dùng preview để lấy sự đồng ý.

### F10 — [P2] Update selection rỗng/NONE đi vào lỗi DB thay vì validation 4xx

**Vị trí:** `Back-end/src/services/bundleService.js:94`,
`evaluateBundle.js:19–35`, `bundleModel.js:179`.

`evaluateBundle(profile,[])` trả valid=true/status=NONE. Service chỉ chặn !valid
nên cố ghi NONE vào Bundle.Status ENUM(COMPLETE,PARTIAL). Combo không rỗng nhưng
không phủ skill nào cũng có thể gặp đường này. FE chặn xóa cuốn cuối không thay
được validation API.

**Đã kiểm chứng:** evaluator thật + model/query constraint fixture. Cần validate
bookIds là mảng ID hợp lệ, giới hạn số lượng, không trùng và chỉ cho lưu kết quả
COMPLETE/PARTIAL có sách/coverage. NONE chỉ là kết quả generate không tạo Bundle.

### F11 — [P2] Reset token dùng lại được sau khi mật khẩu đã đổi

**Vị trí:** `Back-end/src/controllers/authController.js:325–347`.

Nhánh token chỉ verify JWT; không đối chiếu challenge hiện hành/consumed nonce.
Token đã dùng đổi mật khẩu vẫn dùng lại được cho tới expiry. Nhánh OTP xóa đúng
một key email trong khi Map còn alias username trỏ cùng challenge; mã còn có thể
dùng lại qua alias. Đây là lỗi riêng, vẫn còn sau khi đã đóng endpoint lộ inbox.

**Đã kiểm chứng:** cùng reset JWT gọi resetPassword hai lần liên tiếp → cả hai
200 và hai UPDATE trong fixture. Không thử trên người dùng thật.

**Cần sửa:** challenge một lần dùng có ID/used state, consume nguyên tử và vô hiệu
hóa toàn bộ alias sau thành công; token cũ không còn hợp lệ sau challenge mới.
Bổ sung giới hạn gửi/thử OTP; hiện cả routes lẫn controller chưa có attempt budget.

### F12 — [P2] Analytics tin event mua hàng từ client và không kiểm tra bundle owner

**Vị trí:** `Back-end/src/controllers/analyticsController.js:3–8,20–47`.

recordEvent cho client gửi PURCHASE_COMPLETED và bundle/session tùy ý, không kiểm
tra tồn tại/quyền sở hữu/hành động server. Task PHONG-19 ghi rõ không tin purchase
event từ FE. Các event generation/accept cũng có thể bị giả mạo với requestId mới.
AnalyticsService tạo requestId ngẫu nhiên mỗi lần, nên UNIQUE key không tự biến
cùng một hành động retry thành idempotent nếu caller không giữ key.

**Đã kiểm chứng:** request buyer + event PURCHASE_COMPLETED + bundle không thuộc
buyer đi tới INSERT và trả 200 với fixture SQL.

**Cần sửa:** server tự ghi event generation/cart acceptance/checkout ở điểm thành
công, xác minh session/bundle owner và dùng action key ổn định. Không nhận purchase
qua endpoint client. Lưu ý funnel revenue hiện query Order_Detail trực tiếp nên
finding này không khẳng định event giả tự sửa số doanh thu ở query đó.

### F13 — [P1] Hướng dẫn cài/nộp bài không khớp Compose và demo accounts

**Vị trí:** `docs/report/04-implementation.md:156–191`,
`docs/submission/report/PROJECT-REPORT.md:180–194`, `docs/submission/checklist.md:23`.

Lệnh `docker compose up --build -d` được ghi là chạy cả hệ thống, nhưng migrate,
backend, frontend đều khai báo `profiles: [app]`; không bật profile thì chỉ có
MySQL, không có web cổng 3000/API cổng 3001. Ngoài ra hướng dẫn thiếu tạo env/JWT
và ghi credentials `hanh_h/123456`, `admin/123456`, không khớp demo accounts
`hanh_h`/`alice_n` với `Demo@123456`. Migration không tự seed 96 sách như tài liệu.

**Bằng chứng:** đối chiếu Compose, demo-account SQL, runner và hướng dẫn cài đúng
đang có tại `docs/deployment/install.md`. Không khởi động Docker.

**Cần sửa:** dùng một hướng dẫn gốc chính xác; `docker compose --profile app ...`
sau cấu hình, schema/seed tách bạch và tài khoản đúng. Đây ảnh hưởng trực tiếp
Part 4.2: người chấm cài sạch theo báo cáo sẽ không chạy được demo.

### F14 — [P2] Báo cáo thuật toán/slide mô tả sai implementation và scope

**Vị trí:** `docs/report/05-advanced-features.md:59–77`,
`docs/submission/slides/presentation-slides.md:137–157`, báo cáo tổng chương 5.

- Báo cáo ghi Target +30, skill +15/skill, vai trò CORE_TEXTBOOK, budget theo
  giá/thời lượng; code dùng 35T+25L+20K+10R+10B, K là tỷ lệ skill, B=1−price/budget.
- Tài liệu ghi exhaustive <=8 và heuristic >8, code/contract là **15**.
- TOEIC được kể như goal đang hỗ trợ trong báo cáo/demo, nhưng defaults tắt TOEIC
  và public taxonomy chỉ GENERAL/IELTS. Cần ghi TOEIC là kế hoạch mở rộng.
- Runtime 14.2ms trong report/slide không khớp CSV đang commit (tài liệu riêng ghi
  ~210ms, P17 678.33ms). Không có bằng chứng benchmark 96 sách cho con số 14.2ms.
- Tài liệu/business/video hứa giảm 10% combo, trong khi pricing/generate hiện
  cộng giá sách và coupon riêng, không tự cấp ưu đãi 10% theo bundle.
- Câu khẳng định đạt chuẩn/toàn bộ ràng buộc “tuyệt đối” vượt bằng chứng unit test
  và chưa phản ánh lỗi model/FE/permission ở review này.

**Cần sửa:** thống nhất contract v1 và code thực, phân biệt đã làm/dự kiến, fixture/
benchmark/dự báo. Giữ thuật toán rule-based, không mô tả như đã đo tăng hiệu quả
học tập hoặc SLA cho catalog lớn khi chưa có kiểm thử tương ứng.

### F15 — [P2] Bảng tài chính và tỷ lệ chuyển đổi tính sai, kéo lệch report/slide

**Vị trí:** `docs/report/02-business-plan.md:182,229–231` và bản tổng/slide năm 1.

- Dòng doanh thu 4 quý: 92.400 + 227.500 + 529.250 + 975.000 = **1.824.150**
  (nghìn VND), không phải 1.804.150. Sai 20 triệu VND.
- Lợi nhuận gộp quý: 29.568 + 72.800 + 169.360 + 312.000 = **583.728**, không
  phải 563.728. COGS 1.240.422 và net profit 152.078 thực ra khớp các tổng đúng;
  báo cáo đang có các hàng không tự reconcile được.
- 35% × 60% × 18% × 50% = **1,89%**, không phải 3,78% như phễu marketing.
- BMC riêng dùng BEP 40–55 combo với fixed cost 3,5–5 triệu; kế hoạch/tổng dùng
  BEP 165 đơn với fixed cost 14 triệu, nhưng không đánh dấu là hai kịch bản khác.

**Bằng chứng:** phép cộng/nhân trực tiếp trên bảng PR; đây là kiểm tra số học,
không phải xác minh giá thị trường hoặc tư vấn tài chính.

**Cần sửa:** Khôi/Phong chốt một model và giả định, tính lại hàng tổng/tỷ suất/
funnel, đồng bộ BMC/report/slide. Part 2 chiếm 4 điểm nên không nên để số mâu thuẫn.

### F16 — [P2] Checklist “100%” và bản ghép bỏ sót yêu cầu nộp bài

**Vị trí:** `docs/submission/checklist.md:5–31,44`, bản tổng và Part 2.4.

Đề yêu cầu report PDF, slides, video giới thiệu, source/database/install và demo
được triển khai. PR có bản Markdown và kịch bản nhưng chưa có chứng cứ export PDF,
video quay/xuất, URL deploy kiểm thử hoặc bản slide xuất cuối. Nên theo dõi các đầu
ra đó riêng, không gắn “toàn bộ ... 100%” chỉ từ việc viết kịch bản/tài liệu.

Hai yêu cầu từ khóa được ghi trực tiếp trong đề:
- Part 1.2: `fabulous` 5 lần. Chương BMC riêng có 5, nhưng bản tổng PROJECT-REPORT
  dùng để export có **0**, nên ghép cuối đã làm rơi nội dung.
- Part 2.4: `gamer` 5 lần. Kế hoạch kinh doanh mới và bản tổng đều có **0**.

**Cần sửa:** bảo toàn yêu cầu trong đúng phần của bản nộp cuối; đánh dấu Draft/
review/export/record/deploy theo bằng chứng. Số 240/240 trong checklist không
thay cho kiểm thử head, CI=true và DB/browser integration thực tế.

## Đối chiếu phân công và phạm vi

PR đúng hướng tính năng đề xuất của Phong: PHONG-05/06 (seed), 07 (admin metadata),
08 (profile), 09/10/11/12/13 (filter/score/select/closure/evaluate), 14 (sessions/API),
15/16/17/18 (survey/bundle/cart), 19/20/21 (analytics/QA/report), R03 và R06.
Lỗi rounding được báo ở PR #5 **đã sửa**: probe 27.45 → 27.5, mean 63.75 và
tie-break giá đều qua trên PR #11. Không yêu cầu sửa lại lỗi đã được giải quyết.

Tuy nhiên chưa đủ để đóng các task liên quan do F01–F16. PR còn mở rộng sang auth
email/reset, tài chính R02, triển khai R04, báo cáo/slide R05 và checklist R07 của
các owner khác. Việc tích hợp có thể hợp lý, nhưng cần Khôi review commerce/auth/
finance và Bảo review bản nộp cuối, không coi nội dung ghi tên reviewer là bằng
chứng những người đó đã nghiệm thu. TASKS.csv cũng còn nhiều Todo trong khi
checklist mới nói toàn bộ 100%.

Không kết luận hệ thống đã tuân thủ đầy đủ quy định Việt Nam chỉ từ lời mô tả
trong báo cáo; review này kiểm tra sự khớp giữa code/tài liệu/đề, chưa là thẩm định
pháp lý hoặc xác nhận giá/chi phí thị trường của các nhà cung cấp.

## Kiểm tra đã chạy và giới hạn

| Kiểm tra | Kết quả trên head b93045d |
|---|---|
| FE test có sẵn | 93 pass / 14 suite |
| BE unit/contract + 20-profile suite (cô lập DB, không HTTP listener) | 142 pass |
| 3 regression FE reviewer: Buy now thực, đổi identity, mutation đổi route | **3 fail**, tái hiện F04/F05 |
| Probe backend production functions với DB/mail fixture | Xác nhận F01/F02/F03/F06/F09/F10/F11/F12 |
| Probe rounding từ review PR5, đổi sang code PR11 | Pass: 27.5, mean 63.75 |
| Build nguyên head, CI=true | **Fail** no-unused-vars Routes/index.js:23 |

- Bản checkout review có backend dependencies chưa đủ; dùng NODE_PATH tới
  dependency đã cài của checkout chính để chạy test, không sửa manifests hay tải
  package. Nodemailer trong probe mail được stub để không gửi ra ngoài.
- Bỏ `test/app.test.js` khỏi lượt backend vì file đó mở HTTP listener; không gọi
  đây là toàn bộ `npm test` hoặc integration pass. Chạy thêm twenty-profiles rõ
  ràng vì runner mặc định chưa thu thập thư mục `tests/recommendation/`.
- Các lần đầu lỗi do path preload/dependency trong worktree đã được sửa ở cấu
  hình reviewer rồi chạy lại. Không quy những lỗi môi trường đó thành lỗi PR.
- Không khởi động app/FE/BE/Docker, không áp migration/seed, không chạm MySQL thật,
  không gửi mail, không gọi endpoint của deployment, không chạy rich-data script.
- Chưa kiểm thử MySQL transaction/concurrency/migrations thật, SMTP delivery,
  browser responsive/keyboard/a11y hay triển khai trên máy khác.
- SQL constraint trong F06/F10 được đối chiếu migration và mô phỏng ở query
  fixture; log probe không được diễn giải thành việc đã chạy MySQL integration.

Các artifact reviewer ngoài repository:

- `.tools/review-pr11/backend-probes.cjs` — script assertions tái hiện các lỗi backend.
- `.tools/review-pr11/backend-tests.log` — log 142 test.
- `.tools/review-pr11/frontend-tests.log` — log 93 test.
- `.tools/review-pr11/frontend-probes.log` — log 3 regression fail.
- `.tools/review-pr11/build.log` — CI=true build failure.
- `.tools/review-pr11/score-boundary-review.cjs` — xác nhận rounding đã sửa.
- `.review-pr11/my-app/src/__review__/pr11-integration.test.jsx` — test reviewer
  chưa track, không nằm trong commit PR, không sửa test sản phẩm để tạo failure.

## Comment tóm tắt có thể gửi PR #11

Review head b93045d: **Request changes, chưa nên merge**.

Các điểm cần sửa trước:
1. Đóng public /support/recent-emails và bỏ OTP hint trong app deploy: endpoint
   đang lộ OTP/reset token của người khác ngay cả khi có cấu hình SMTP.
2. Bổ sung quyền admin cho /analytics/dashboard và /analytics/funnel; buyer hiện
   đọc được doanh thu toàn hệ thống và email của khách hàng khác.
3. bundleModel.js:54 đọc sai Prerequisite_Book_ID thay vì Prerequisite_book_ID;
   dependent bị loại vì metadata thành [undefined].
4. Nút Mua ngay gửi route state nhưng OrderPage thật chỉ checkout giỏ hàng;
   có thể hiển thị/mua sản phẩm khác combo. Test hiện tại mock mất trang đích.
5. BundlePage không invalidate mutation theo bundleId/session: response A trả
   chậm có thể ghi đè B sau đổi URL. Regression mới đã fail.
6. Reset phải evaluate current catalog trước khi ghi, chặn invalid và ghi CURRENT
   theo giá/phút/score mới. Hiện đang copy snapshot cũ và cố ghi status INVALID.
7. Bỏ import IntegrationPage thừa ở Routes/index.js:23: build CI=true đang fail.
8. Rich-data script phải chỉ chạy trên fixture DB; hiện sửa toàn bộ giá/kho/đơn
   từ .env thật, không transaction/idempotence và có thể gắn detail nhầm order.

Cần xử lý thêm: edit thiếu tiên quyết không được âm thầm thêm lại; validate
selection rỗng/NONE trước DB; reset token phải một lần dùng; analytics không nhận
purchase/owner tùy ý từ FE. Báo cáo/slide/checklist phải đồng bộ công thức 35/25/
20/10/10, ngưỡng 15, scope GENERAL/IELTS, số liệu tài chính, profile Docker và tài
khoản demo; sửa các yêu cầu từ khóa bị rơi khỏi bản nộp cuối.

Kiểm thử: 93 FE và 142 BE unit/contract kiểm tra cô lập qua; **3 regression FE
bổ sung fail và CI=true build fail**. Probe backend xác nhận các finding trên.
Rounding của PR5 đã sửa và probe cũ qua. Chưa chạy MySQL/browser/SMTP thật.
Nhờ sửa và thêm regression ở lớp model/service/route integration trước khi review lại.

Đây là nội dung chuẩn bị tại local; chưa đăng comment/Request changes lên GitHub,
chưa resolve conversation, chưa merge PR.
