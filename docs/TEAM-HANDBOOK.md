# Sổ tay nhóm — StudyShelf English

**Thành viên: Bảo, Khôi, Phong.** Môn Electronic Commerce (CO3027), học kỳ 261.
Phiên bản phân công theo tên, ngày 20/10/2026. Hạn đề: **23:59 ngày 14/11/2026**.

## Đọc file này như thế nào?

File này gộp đủ **phạm vi + quyền sửa file + lịch + 65 task + hợp đồng API**.
Khôi và Phong có thể đọc độc lập, không cần nhận thêm các file kế hoạch riêng.

1. Đọc Phần I để hiểu sản phẩm, phạm vi, file thuộc ai và các mốc tích hợp.
2. Đọc các task mang mã tên mình ở Phần II, rồi đọc R01–R08 để biết phần hồ sơ.
3. Đọc Phần III trước khi code API/service hoặc nối dữ liệu với người khác.
4. Đọc task mà mình phụ thuộc và task đang tiêu thụ đầu ra của mình.
5. Chốt contract trước khi triển khai; mỗi task chỉ có một người thực hiện.

## Phân công tóm tắt

| Thành viên | Phạm vi chính | Task | Giờ ước tính |
|---|---|---:|---:|
| Bảo | Cửa hàng, danh mục, theme, router/menu, hồ sơ cá nhân, tài liệu UI và bản ghép báo cáo | 19 | 52 |
| Khôi | HTTP client/hợp đồng API, auth BE, giỏ/checkout/đơn/giao hàng/thanh toán, migration và deploy | 23 | 64 |
| Phong | State phiên FE, đăng nhập/đăng ký, metadata, profile học tập, lộ trình và combo | 23 | 61 |

Tổng 65 task, 177 giờ làm tập trung. Dự phòng thêm 20–25% cho review và tích hợp.
Phần Bảo có cập nhật ngày 28/10/2026 trên branch `feat/bao-storefront-catalog`; xem [bàn giao của Bảo](BAO-IMPLEMENTATION.md). Task còn review/tích hợp/kiểm tra runtime chưa được coi là Done. Trạng thái Khôi/Phong được giữ nguyên.

## Việc bắt đầu

- **Bảo:** BAO-01 thiết kế luồng/5 màn hình; BAO-02 chuẩn bị theme/component.
- **Khôi:** KHOI-01 migration runner; KHOI-02 HTTP client/DTO; chốt auth/stock contract.
- **Phong:** PHONG-01 quy tắc học tập; PHONG-03 schema; PHONG-02 state phiên FE.

## Repo và tài liệu nguồn

- Repo làm việc: https://github.com/giabao182/StudyShelf-English
- Mọi người clone cùng repo, tạo branch theo task. Nếu repo Private, chủ repo cấp
  quyền cho từng thành viên trước khi clone/push; tài liệu này chưa cấp quyền tự động.
- README trong repo có hướng dẫn chạy FE/BE/MySQL và tài khoản demo.
- Đối chiếu thêm file idea gốc và PDF đề gốc trong gói tài liệu nếu cần xem nguyên văn.
- Không tự thay đổi file chung ngoài owner; đề nghị đổi qua PR và cập nhật contract.

Các file nguồn kế hoạch trong repo là `docs/TEAM-PLAN.md`,
`docs/WORK-BREAKDOWN.md`, `docs/API-CONTRACT.md`, `docs/TASKS.csv`.
Bản sổ tay là ảnh chụp thống nhất để chia sẻ; khi cập nhật kế hoạch phải đồng bộ bản tổng hợp.

---

## Phần I — Phạm vi, phân công và tích hợp

Môn Electronic Commerce (CO3027), học kỳ 261. Lập ngày 20/10/2026.
Hạn trong PDF: **23:59 ngày 14/11/2026**. Mục tiêu nhóm hoàn thiện trước 13/11.

### 1. Cách dùng bản phân công

Thành viên: **Bảo, Khôi, Phong**. Mỗi task ghi rõ người thực hiện và người review.
Đọc sổ tay nhóm nếu muốn xem toàn bộ nội dung trong một file.
Kế hoạch dựa trên toàn bộ `idead.md` (19 mục), đề PDF (4 trang), code hiện có và
trạng thái chạy thử: React/Express/MySQL Docker, Book có 34 dòng.

- Breakdown 65 task: công việc, file, phụ thuộc, nghiệm thu,
  số giờ, người làm và người review cho từng task.
- CSV để tạo board: một dòng/task, nhập bằng UTF-8 trong Excel hoặc
  công cụ quản lý có hỗ trợ CSV. Chưa tạo issue hay giao việc lên GitHub.
- Hợp đồng API và dữ liệu: bản đề xuất để Bảo/Khôi/Phong chốt trước code.

Các file/API/tables mới trong kế hoạch **chưa được triển khai**. Giữ công nghệ đang
chạy, tận dụng module cũ. Không đổi framework hoặc tên thư mục giữa đợt làm bài.

### 2. Ba người chịu trách nhiệm gì?

| Người | Phụ trách chính | Làm FE | Làm BE/dữ liệu | Đầu ra để demo |
|---|---|---|---|---|
| **Bảo** | Cửa hàng, danh mục và nền giao diện | Home/list/detail, hồ sơ cá nhân, admin sách, router/theme chung | API sách/tác giả/danh mục, schema thông tin bán sách | Tìm/lọc, xem sách, quản trị sách và điều hướng hoàn chỉnh |
| **Khôi** | Giao dịch, hợp đồng API và vận hành | HTTP client chung, cart/checkout/my orders, admin order/shipping/user | Auth, quyền, giá/coupon, tồn kho, đơn/thanh toán/giao hàng, migration runner, deploy | Đơn mua sách đơn hoặc combo được tạo đúng, giao hàng/thanh toán demo, URL truy cập được |
| **Phong** | Phiên FE, học tập và combo | Đăng nhập/đăng ký, state phiên, khảo sát, kết quả combo, thay sách, admin metadata riêng | Metadata/profile/path, lọc/chấm điểm/chọn combo, tiên quyết, event/đánh giá | Phiên FE nhất quán; từ nhu cầu tạo combo có lý do, giá, thứ tự học, sửa được và đưa vào giỏ |

Mỗi người hoàn thiện một luồng từ giao diện tới dữ liệu. Bảo ghép router/menu,
nền giao diện và bản báo cáo cuối; Khôi giữ HTTP client, hợp đồng API và triển khai;
Phong giữ state phiên FE và tính hợp lệ của combo. Mỗi đầu ra có đúng một người
chịu trách nhiệm cuối.

| Người | Task phát triển | Task hồ sơ | Tổng task | Giờ ước tính |
|---|---:|---:|---:|---:|
| Bảo | 16 | 3 | 19 | 52 |
| Khôi | 20 | 3 | 23 | 64 |
| Phong | 21 | 2 | 23 | 61 |
| **Tổng** | **57** | **8** | **65** | **177** |

Đây là giờ làm tập trung, đã tận dụng code cũ, chưa gồm thời gian chờ. Dự phòng
20–25% cho review/tích hợp/sửa lỗi: khoảng 65–80 giờ/người. Mỗi thành viên đối chiếu
lịch với thời gian thực tế, cập nhật ước lượng sau những task đầu tiên. Không dùng
số task để đo đóng góp; mỗi task có số giờ và tiêu chí riêng.

### 3. Phạm vi nên chốt cho phiên bản nộp

#### Phần phải có theo đề và MVP của idea

- B2C bán sách tiếng Anh; tài khoản buyer/admin; catalog/search/filter/detail.
- Quản trị thông tin sách, metadata, giá và tồn kho có kiểm soát.
- Khảo sát/lưu một hồ sơ học tập; chọn lộ trình mẫu; combo theo ngân sách.
- Giải thích đề xuất, thứ tự học và thời lượng ước tính; thay/xóa/khôi phục combo.
- Thêm sách lẻ hoặc cả combo vào giỏ; cập nhật số lượng; quote phía server.
- Địa chỉ nhận hàng, ít nhất hai lựa chọn giao hàng demo có phí/ETA; COD và
  thanh toán mô phỏng có success/failure/cancel.
- Lịch sử/chi tiết đơn, admin cập nhật quy trình, xử lý hủy và tồn kho.
- Demo deploy hoạt động; source/SQL/migrations/seed/hướng dẫn; báo cáo/slide/video.
- Kiểm thử nghiệp vụ rủi ro và định lượng thuật toán theo dữ liệu kiểm thử.

**Phạm vi nội dung đề xuất:** triển khai sâu hai mục tiêu `GENERAL` và `IELTS`
trong bản đầu, tối thiểu 30 sách/edition có metadata. Đây là khuyến nghị quản lý
phạm vi, không phải ràng buộc của giảng viên. Nếu nhóm muốn TOEIC thay IELTS,
thống nhất trước 23/10 và đổi fixture/template tương ứng. Schema có thể mở rộng
thêm mục tiêu; không hiển thị một mục tiêu là đã hỗ trợ khi chưa có dữ liệu/lộ trình.

#### Phần có thể mở rộng sau khi các task chính qua nghiệm thu

| Mã mở rộng | Owner duy nhất | Nội dung | Điều kiện để bắt đầu |
|---|---|---|---|
| X-BAO-1 | Bảo | Wishlist/review/history hoàn thiện thêm | BAO-14/BAO-16 qua, không làm chậm luồng mua hàng |
| X-KHOI-1 | Khôi | Dashboard doanh thu từ dữ liệu thật của demo | KHOI-17/KHOI-19 qua; định nghĩa KPI thống nhất R02 |
| X-PHONG-1 | Phong | So sánh 2–3 combo/thuật toán | PHONG-20 qua; có fixture và baseline đáng tin |
| X-PHONG-2 | Phong | Quản lý nhiều profile/theo dõi tiến độ | MVP đủ; thêm schema bằng migration mới |
| X-PHONG-3 | Phong | UI chỉnh trọng số/quy tắc/lộ trình thay file cấu hình | PHONG-01/PHONG-06 ổn định; Bảo chỉ đăng ký tab |
| X-PHONG-4 | Phong | Mở thêm TOEIC/giao tiếp/học thuật | Có đủ metadata/template/test cho từng goal |

Các X-task chưa nằm trong 177 giờ và chưa cam kết nộp. Quy tắc/trọng số/lộ trình
MVP được cấu hình có phiên bản trong code/seed; admin metadata có UI. Phần dựng
trình chỉnh quy tắc tổng quát trong idea được đặt ở X-PHONG-3 để nhóm thấy rõ lựa chọn.
Giữ ngoài phạm vi AI/ML/chatbot/gia sư và hệ thống học tương tác đầy đủ như idea.

### 4. Ranh giới file — nguyên tắc tránh trùng việc

**Một file có một owner.** Người khác cần đổi file đó mở ticket/PR đề nghị; owner
thực hiện phần tích hợp. Reviewer đọc và góp ý, không tự push vào branch người làm.

| File/nhóm file | Owner | Người khác phối hợp thế nào? |
|---|---|---|
| `my-app/src/App.js`, `index.js`, `redux/store.js`, `redux/slide/userSlide.js`, `context/AuthContext.jsx` | Phong | Bảo gửi yêu cầu route guard; Khôi cung cấp auth API, không tự sửa state FE |
| `my-app/src/Routes/index.js`, các slice product/location đang dùng | Bảo | Khôi/Phong gửi tên export/route; Bảo đăng ký |
| `my-app/src/Services/httpClient.js` | Khôi | Bảo/Phong import client, không tạo thêm client/token store |
| `ProductService.js`, Home/Products/TypeProduct/ProductDetails, `ProductDetailComponent` | Bảo | Khôi cung cấp CartService; Phong cung cấp metadata hợp đồng |
| FE SignIn/SignUp và state phiên | Phong | Khôi cung cấp auth API; Bảo cung cấp theme/route |
| FE Profile/MyPhone/Forgot/Reset | Bảo | Khôi phụ trách API hồ sơ và quyết định endpoint an toàn |
| Header/Default/Navbar/Slider, CSS gốc, public branding, button/input/table dùng chung | Bảo | Khôi/Phong dùng props/classes; CSS module riêng do người đó sửa |
| `my-app/package.json`, `my-app/package-lock.json` | Khôi | Thêm thư viện phải báo Khôi, tránh 3 lockfile cùng đổi |
| `AdminPage.jsx` và menu/layout admin | Bảo | Khôi/Phong chỉ bàn giao component riêng; Bảo ghép tab/menu |
| FE Cart/Order/MyOrder/OrderDetail, `AdminOrder`, `AdminShipping`, `AdminUser` | Khôi | Bảo cung cấp theme; Khôi sửa nội dung và responsive của trang Khôi |
| `CartService.js`, `CheckoutService.js` | Khôi | Bảo/Phong gọi theo interface; không tự viết request giỏ/checkout khác |
| FE LearningProfile/Recommendation/Bundle, `components/recommendation`, `AdminLearningMetadata` | Phong | Bảo nối route/menu; Khôi cung cấp API giỏ/checkout |
| FE LearningProfile/LearningMetadata/Recommendation/Analytics services | Phong | Dùng httpClient của Khôi |
| BE `bookControler`, `bookModel`, `ProductServices`, routes sách/tác giả/danh mục | Bảo | Phong cung cấp helper đọc metadata; Khôi review mutation quyền/stock |
| BE auth/user/cart/order/payment/shipping/coupon, middleware; review/wishlist/history API legacy | Khôi | BAO-14 phát hiện lỗi legacy gửi Khôi sửa API; Phong chỉ import middleware |
| BE learning/profile/metadata/path/recommendation/bundle/analytics mới | Phong | Khôi dùng `loadBundleForUser`; không viết lại bộ chọn sách |
| BE `src/index.js`, `src/config/db.js`, các manifest backend/root, Compose/CI/hosting | Khôi | Bảo/Phong xuất router/hàm, Khôi đăng ký; không cùng sửa entrypoint |
| `Back-end/BookHubVN.sql`, runner migration, README, môi trường mẫu | Khôi | Bảo/Phong viết migration riêng; Khôi cập nhật hướng dẫn/snapshot khi cần |
| Migration `010_catalog.sql` | Bảo | Khôi review và quyết định thứ tự áp dụng |
| Migration `020_commerce.sql`, runner `000` | Khôi | Phong nêu yêu cầu liên kết bundle trước khi Khôi chốt |
| Migration `030_learning.sql`, `040_recommendation_events.sql`, seed tiếng Anh/lộ trình | Phong | Khôi review các FK hoặc phần chạm Order_Detail |
| `docs/API-CONTRACT.md` bản đã chốt | Khôi | Bảo/Phong gửi đề xuất thay đổi, Khôi ghép một bản thống nhất |
| `docs/contracts/order-state.md` | Khôi | Bảo/Phong dùng đúng enum và transition |
| `docs/contracts/recommendation-rules.md` | Phong | Bảo/Khôi dùng đúng giới hạn và tiêu chí valid |
| Chương báo cáo, test, fixture | Owner theo task | Chỉ viết trong thư mục/task của mình; Bảo ghép bản PDF/slide |

Đường dẫn `.../services/` có thể tạo mới. Giữ đúng hoa/thường của tên bảng cũ
(`Book`, `Buyer`, `User`...) để không lặp lỗi MySQL Linux. Không sửa SQL khởi tạo
rồi xóa volume mỗi lần cần thêm cột; dùng migration và giữ dữ liệu đang có.

Sau khi migration đã được người khác áp dụng, không sửa nội dung file đó; thêm
migration sửa tiếp, đánh số mới trong dải owner đã thống nhất. Migration 040 có thể thêm
liên kết tới bảng đơn theo thỏa thuận KHOI-06; chỉ Phong sửa file 040, Khôi review.

### 5. Các điểm giao nhau đã tách rõ

#### 5.1. Sách cơ bản và metadata

Bảo sửa tên/ảnh/tác giả/danh mục/mô tả/giá/trạng thái bán. Phong sửa goal/level/skill/
topic/stage/role/duration/prerequisite trong component và endpoint riêng.
Bảo hiển thị metadata bằng helper PHONG-04. Tồn kho được cập nhật qua hàm có kiểm soát
của KHOI-06; quản trị Bảo không ghi đè stock bằng giá trị cũ trong form sửa mô tả.

#### 5.2. Hồ sơ cá nhân và hồ sơ học tập

Bảo sở hữu trang thông tin cá nhân, Khôi sở hữu API User. Phong sở hữu một profile học tập
liên kết User_ID, không sửa role/tên/địa chỉ/mật khẩu. Bảo chỉ đặt link tới trang Phong.

#### 5.3. Combo và giỏ hàng

Phong quyết định bộ sách và tính hợp lệ; Khôi quyết định thay đổi giỏ/giá/stock/đơn.
PHONG-18 gọi CartService của KHOI-09 với bundleId/requestId, không tự thêm từng cuốn bằng
nhiều request riêng. Khôi đọc bundle thuộc user rồi thêm nguyên tử. BAO-08 cũng gọi
cùng CartService khi thêm sách lẻ.

#### 5.4. Giá combo và giá checkout

KHOI-07 là một nguồn tính giá từ dữ liệu server. Phong sử dụng giá đó để kiểm tra budget.
MVP đặt giảm giá combo tự động bằng 0; coupon áp ở checkout, không cộng chồng ưu
đãi chưa định nghĩa. Đây là lựa chọn triển khai ban đầu, cần ghi đúng trong báo cáo
định giá; bundling vẫn có giá trị tư vấn/chọn bộ sách dù chưa giảm giá.
Budget trong khảo sát là **tiền sách**; FE ghi rõ chưa gồm phí giao hàng.
Nếu nhóm muốn budget là tổng thanh toán, phải đổi contract/rule/UI/test cùng lúc.

#### 5.5. Tiên quyết và trình độ

Phong không lọc bỏ ngay mọi sách có prerequisite chưa được người dùng học, vì combo
có thể chứa sách nền ở bước trước. Chi phí và thời lượng phần nền phải được tính
khi chọn combo. Chu trình hoặc thiếu prerequisite không được gắn nhãn COMPLETE.

#### 5.6. Auth và route guard

Phong xử lý state phiên/route guard, Bảo giữ bảng route; Khôi kiểm quyền ở backend.
Phong dùng middleware Khôi. Quyền admin
không được quyết định chỉ bởi localStorage hoặc việc có nút trên giao diện.
Quên mật khẩu cũ được ẩn/tắt trong MVP; không mở lại khi chưa có xác minh email.

### 6. Task thực hiện trước để mở đường

Trong 21–23/10, mỗi người có việc riêng:

| Người | Task bắt đầu | Bàn giao để hai người còn lại tiếp tục |
|---|---|---|
| Bảo | BAO-01, bắt đầu BAO-02 | Bản thiết kế và quy ước component giao diện |
| Khôi | KHOI-01, KHOI-02; bắt đầu KHOI-03/KHOI-06 | Runner migration, HTTP client/mock/DTO, auth contract và tiền/trạng thái/stock |
| Phong | PHONG-01, thiết kế PHONG-03; bắt đầu PHONG-02 | Từ điển metadata/rules, schema học tập, fixture combo và state phiên FE |

Ngày 23/10 chốt contract v1. Có thể review bằng họp ngắn và PR, không cần chờ mọi
API chạy xong. FE Bảo/Khôi/Phong dùng fixture theo cùng DTO, BE có bộ request/response mẫu.
Đây là phụ thuộc dữ liệu, không phải lý do để một người phải ngồi chờ.

```mermaid
flowchart LR
  START["21–23/10: contract, UI, migration runner"] --> CATALOG["Catalog: Bảo; metadata: Phong"]
  START --> PRICING["Auth BE, stock, pricing: Khôi"]
  CATALOG --> BUNDLE["Combo, lộ trình và phiên FE: Phong"]
  PRICING --> CART["Giỏ và checkout: Khôi"]
  BUNDLE --> INTEGRATION["03–05/11: thêm combo vào giỏ"]
  CART --> INTEGRATION
  INTEGRATION --> VERIFY["06–09/11: test, sửa lỗi, deploy"]
  VERIFY --> SUBMIT["10–13/11: hồ sơ và bản nộp"]
```

### 7. Lịch tích hợp theo mốc

| Mốc | Kết quả cần thấy | Người chốt |
|---|---|---|
| **23/10** | Contract, phạm vi, 5 mockup, runner và schema proposal; branch bắt đầu chạy độc lập bằng fixture | Bảo chốt mockup; Khôi chốt contract/migration; Phong chốt rules |
| **28/10** | API catalog/metadata/auth/cart dùng được; bộ sách/lộ trình mẫu có căn cứ | Bảo catalog, Khôi auth/cart, Phong data |
| **02/11** | Home/list/detail/admin sách; quote/order transaction; generate/read/edit combo đã có | Bảo/Khôi/Phong theo module |
| **05/11** | Một luồng đầy đủ: nhu cầu → combo → chỉnh → cart → checkout → lịch sử đơn | Khôi chốt giao dịch, Bảo ghép route, Phong chốt combo |
| **08/11** | Code freeze tính năng chính; test và kiểm tra quyền/cạnh tranh/negative cases; UI mobile | Mỗi owner ký phần mình, peer review chéo |
| **09/11** | Demo deploy và hướng dẫn cài được từ clone mới | Khôi |
| **10–12/11** | Báo cáo nguồn/chương, bảng tài chính, UI evidence, slide, kịch bản video | Bảo ghép, Khôi số liệu, Phong phần nâng cao |
| **13/11** | Bản PDF/slide/video/source và link chạy đã kiểm tra | Bảo chịu trách nhiệm nộp, Khôi/Phong đối soát |
| **14/11** | Dự phòng; hạn chính thức 23:59 | Bảo xác nhận bộ nộp |

Nghiên cứu thị trường, BMC, tài chính và marketing bắt đầu song song từ tuần đầu.
Các mốc R01/R02/R03 là hạn bản cuối, không phải ngày mới bắt đầu viết.

### 8. Bao phủ từng phần của đề

| Yêu cầu | Điểm | Task/owner chính | Bằng chứng |
|---|---:|---|---|
| 1.1: vấn đề/giải pháp/thị trường/đối thủ/SWOT/khách hàng/khác biệt/khả thi | 1.0 | R01 Bảo, R03 Phong, R02 Khôi | Nguồn nghiên cứu, mô tả B2C, SWOT, khả thi kỹ thuật/tài chính |
| 1.2: Business Model Canvas | 0.5 | R03 Phong | Canvas đủ 9 ô, thống nhất mô hình doanh thu và chi phí |
| 2.1: revenue model | 0.5 | R02 Khôi | Nguồn thu bán sách/combo, phân biệt doanh thu và lợi nhuận |
| 2.2: pricing/cost/BEP/assumptions | 1.5 | R02 Khôi, KHOI-07 | Bảng tài chính có công thức, nguồn chi phí và giả định |
| 2.3: positioning/channels/acquisition/retention | 1.0 | R01 Bảo | Kế hoạch marketing gắn nhóm khách hàng |
| 2.4: timeline/cost/users/revenue/profit/KPI/cách đo | 1.0 | R02 Khôi, PHONG-19/PHONG-21, bản phân công | Dự báo có kịch bản; số đo thật/fixture tách rõ |
| 3.1: 5 màn hình bắt buộc | 1.0 | BAO-01/BAO-11; KHOI-10/KHOI-15 | Mockup và ảnh home/list/detail/cart/checkout |
| 3.2: visual principles/usability/accessibility | 0.5 | BAO-02/BAO-11/BAO-13, Khôi/Phong tự kiểm UI riêng | Lý do thiết kế và checklist có minh họa |
| 4.1: demo deploy và chức năng thương mại/bảo mật/platform/hosting | 1.5 | BAO-04–BAO-10, KHOI-03–KHOI-19, R04 | URL demo, luồng mua hàng, giải thích framework/tính năng tự làm |
| 4.2: source/database/install | 0.5 | KHOI-20/R08 | Repo, seed/migrations, README, thử cài sạch |
| 5: feature hiện đại và giải thích lợi ích | 1.0 | PHONG-01–PHONG-21; BAO-13/KHOI-15/PHONG-16 | Combo cá nhân hóa theo rule và mobile-first; đo coverage/budget/prerequisite và UX |
| Submission: PDF/source/slide/video giới thiệu | — | R05 Bảo, R06 Phong, R07 Bảo, R08 Khôi | Bộ file và link mở được |

Mục tiêu đầu đề còn yêu cầu phù hợp quy định TMĐT Việt Nam: R03 tìm nguồn và xác
định nghĩa vụ liên quan mô hình, R04 mô tả cách thể hiện trên demo. Bản phân công
không khẳng định sản phẩm đã hoàn tất thủ tục pháp lý.

PDF có ghi dùng `fabulous` 5 lần ở phần BMC và `gamer` 5 lần trong phần được ghi
chú ở Part 2. Phong (R03) xác minh cách áp dụng với giảng viên, Khôi soát phần tài chính,
Bảo kiểm tra bản ghép cuối. Không tự coi hai ghi chú là đã được giảng viên bỏ qua.

### 9. Quy trình Git và review

1. Main chỉ nhận PR đã review. Trước khi bắt đầu, kéo bản main mới và nhận đúng
   task ID trên board. Mỗi task có đúng một assignee.
2. Tên branch: `feat/BAO-07-catalog-filters`, `fix/KHOI-12-checkout-transaction`,
   `feat/PHONG-11-budget-bundle`; tài liệu dùng `docs/R02-finance`.
3. Một PR thường 1 task, tối đa một cặp task cùng owner/phụ thuộc sát. Không
   gom đổi theme, schema, checkout và thuật toán vào cùng PR.
4. PR ghi: task ID, file đã đổi, request/response nếu có, migration, cách kiểm
   tra, ảnh/video ngắn của hành vi. Không gửi mật khẩu thật trong mô tả.
5. Mặc định review Bảo → Khôi → Phong → Bảo: task Bảo do Khôi review, Khôi do Phong review, Phong do Bảo review.
   Khi sửa hợp đồng giao nhau, thêm người tiêu thụ làm reviewer; vẫn một owner sửa.
6. Owner của file chung ghép thay đổi. Ví dụ Phong không chỉnh AdminPage hoặc
   index.js BE để mount router; Phong gửi export + đoạn đăng ký cho Bảo/Khôi.
7. Không commit `.env`, `node_modules`, build, dữ liệu Docker. Lockfile thuộc
   người giữ manifest. Database mỗi người dùng volume riêng, không chung DB dev.
8. Main nhận PR nhỏ hằng ngày; 28/10, 02/11, 05/11 có buổi chạy tích hợp. Nhóm
   tự chạy các tiến trình; agent chỉ chạy khi được yêu cầu rõ.

### 10. Definition of Done chung

- Chỉ thay file thuộc phạm vi hoặc đã được owner file chung đồng ý phối hợp.
- Có hành vi thành công, rỗng/lỗi, validation và quyền phù hợp.
- API thay đổi đã cập nhật contract/fixture; tiền VND và đơn vị thời gian thống nhất.
- Migration không xóa dữ liệu và áp dụng đúng thứ tự; seed có nguồn/nhãn giả định.
- Test tương xứng rủi ro, không test chỉ để lặp lại triển khai. Module mới phải có
  kết quả kiểm tra cụ thể; không dùng câu “chạy được” thay bằng chứng.
- PR được peer review, merge main, kiểm tra luồng tích hợp liên quan và cập nhật board.
- Khi một task trên 4 giờ hoặc đang đụng cùng file hai người, chia lại trước khi code.

### 11. Kịch bản nghiệm thu xuyên ba người

| Case | Dữ liệu/hành động | Kết quả | Người sửa nếu lỗi |
|---|---|---|---|
| E01 | User mới đăng ký/login, refresh | Phiên và user.id đúng, không bị thành admin | Phong FE, Khôi BE |
| E02 | Tìm sách, kết hợp goal/level/price, mở chi tiết | Filter và metadata khớp | Bảo API/UI, Phong metadata |
| E03 | Profile có lời giải, budget xác định | Combo trong budget, có lý do/thứ tự và coverage | Phong |
| E04 | Budget không đủ hoặc thiếu skill | NONE/PARTIAL có lý do, không giả đạt đủ | Phong |
| E05 | Xóa sách tiên quyết, thay bằng sách quá giá | Preview báo vi phạm, không lưu combo gắn nhãn hợp lệ | Phong |
| E06 | Thêm cả combo, một cuốn vừa hết hàng | Không thêm dở vào giỏ; UI có cách xem lại | Khôi API, Phong UI |
| E07 | Đổi giá sau quote, bấm đặt đơn | 409/quote mới, người dùng xác nhận lại | Khôi |
| E08 | Hai người mua cuốn cuối cùng | Một đơn thành công; không âm kho/đơn trùng | Khôi |
| E09 | Một user truy cập order/bundle của user khác | 403 hoặc 404, không trả dữ liệu người khác | Khôi order, Phong bundle |
| E10 | Payment demo success/failure/cancel, COD | Số tiền và trạng thái đúng, không tự paid khi thất bại | Khôi |
| E11 | Hủy cùng đơn hai lần | Hoàn kho tối đa một lần, giữ lịch sử | Khôi |
| E12 | Clone mới, deploy, mở từ thiết bị khác | README/seed/migration đủ; route refresh và API chạy | Khôi; Bảo sửa route FE |

Khi báo lỗi ghi theo case/task và owner file, không giao cho cả ba người cùng sửa
một lỗi. Bảo tổ chức chạy thử, mỗi người sửa phần mình; Khôi chốt tính đúng giao dịch,
Phong chốt tính hợp lệ combo. Với lỗi xuyên module, Bảo/Khôi/Phong xác định một task gốc và
những task phối hợp trước khi đổi code.

---

## Phần II — Toàn bộ 65 task

Thành viên: **Bảo, Khôi, Phong**. Các đường dẫn mới là **đề xuất tạo**, không phải file đã tồn tại.
Mỗi task có **một người thực hiện**; reviewer kiểm tra, không cùng viết trên branch của task.
Giờ là ước lượng công sức tập trung, không phải thời gian chờ hay cam kết tiến độ.

- Bảo: 19 task, 52 giờ (16 task phát triển + 3 task hồ sơ).
- Khôi: 23 task, 64 giờ (20 task phát triển + 3 task hồ sơ).
- Phong: 23 task, 61 giờ (21 task phát triển + 2 task hồ sơ).
- Tổng: 65 task, 177 giờ; dự phòng thêm 20–25% cho review, sửa lỗi và tích hợp.
- P0: nền tảng hoặc điều kiện cần qua trước khi tích hợp/deploy; P1: chức năng/bàn giao bắt buộc. Cả P0/P1 đều nằm trong phạm vi nộp.

Mã BAO-*, KHOI-*, PHONG-* xác định người làm; R01–R08 là task hồ sơ có tên owner riêng.
Đọc quy tắc phân việc và hợp đồng API trước khi bắt đầu.
Phần Bảo có cập nhật ngày 28/10/2026 trên branch `feat/bao-storefront-catalog`; xem [bàn giao của Bảo](BAO-IMPLEMENTATION.md). Task còn review/tích hợp/kiểm tra runtime chưa được coi là Done. Trạng thái Khôi/Phong được giữ nguyên.

### Bảo — Cửa hàng, danh mục và điều hướng

#### BAO-01 — Thiết kế luồng và 5 màn hình bắt buộc

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `docs/ui/storefront-design.md`; `docs/ui/mockups/`.
- **Thực hiện:** Vẽ trang chủ, danh sách, chi tiết, giỏ, checkout; thêm sơ đồ sang khảo sát/combo. Khôi góp ý checkout, Phong góp ý combo, Bảo chỉnh bản thiết kế gốc.
- **Hoàn thành khi:** Có bản desktop/mobile cho 5 trang, trạng thái loading/rỗng/lỗi; Khôi/Phong xác nhận đầu vào cần dùng.
- **Đối chiếu:** 3.1; **trạng thái:** Review pending.

#### BAO-02 — Bộ giao diện và thương hiệu dùng chung

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `BAO-01`
- **Phạm vi file:** `my-app/src/index.css`; `my-app/src/hooks/components/HeaderComponents/`; `my-app/src/hooks/components/DefaultComponent/`; `my-app/src/hooks/components/NavbarComponent/`; `my-app/src/components/ui/`; `my-app/public/index.html`; `my-app/public/manifest.json`.
- **Thực hiện:** Đổi tên hiển thị StudyShelf, menu và CTA; đặt màu, font, khoảng cách, nút/input chung. Khôi/Phong dùng component hoặc class đã công bố.
- **Hoàn thành khi:** Header/footer và tên tab đúng dự án; keyboard focus rõ; token/component có ví dụ dùng để Khôi/Phong không tự tạo bản khác.
- **Đối chiếu:** 3.1;3.2; **trạng thái:** Review pending.

#### BAO-03 — Hồ sơ người dùng và xử lý trang reset chưa an toàn

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `PHONG-02`, `KHOI-04`
- **Phạm vi file:** `my-app/src/pages/ProfilePage/`; `my-app/src/pages/MyPhonePage/`; `my-app/src/pages/ForgotPasswordPage/`; `my-app/src/pages/ResetPasswordPage/`.
- **Thực hiện:** Nối hồ sơ cá nhân với API Khôi; ẩn luồng quên/reset cũ khi BE chưa có xác minh email. Hồ sơ học tập là module Phong, không gộp logic vào ProfilePage.
- **Hoàn thành khi:** Sửa tên/địa chỉ/điện thoại đúng người; link hồ sơ học tập chuyển tới trang Phong; không còn luồng lấy reset token bằng username/email.
- **Đối chiếu:** 4.1; **trạng thái:** Integration pending.

#### BAO-04 — Migration cho thông tin bán sách cơ bản

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 24/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/migrations/010_catalog.sql`; `Back-end/src/models/bookModel.js`.
- **Thực hiện:** Bổ sung trạng thái kinh doanh/mô tả nếu thiếu, chỉ mục tìm kiếm cần thiết. Giữ Book_ID và bảng Book hiện có; metadata học tập do PHONG-03 tạo.
- **Hoàn thành khi:** Chạy qua runner Khôi không xóa dữ liệu; sách ẩn không xuất hiện công khai; sách đã có đơn không bị xóa vật lý.
- **Đối chiếu:** 4.1; **trạng thái:** Database verification pending.

#### BAO-05 — API danh mục, tìm kiếm và lọc

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `BAO-04`, `PHONG-04`
- **Phạm vi file:** `Back-end/src/controllers/bookControler.js`; `Back-end/src/routes/bookRoutes.js`; `Back-end/src/models/bookModel.js`; `Back-end/src/services/ProductServices.js`.
- **Thực hiện:** Mở rộng GET /books và /books/:id, search/goal/skill/level/language/price/sort; gọi hàm đọc metadata do Phong cung cấp. Giữ response legacy qua adapter đã chốt.
- **Hoàn thành khi:** Tìm tên/tác giả/từ khóa, kết hợp ít nhất 3 bộ lọc; không lộ sách ẩn; trả giá/tồn kho và metadata; lọc sai trả 400.
- **Đối chiếu:** 4.1;idea6.2; **trạng thái:** Integration pending.

#### BAO-06 — Adapter dữ liệu sách trên FE

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-02`, `BAO-05`
- **Phạm vi file:** `my-app/src/Services/ProductService.js`.
- **Thực hiện:** Chuẩn hóa Book_ID/Price/Stock_quantity sang BookDTO dùng trên FE; giữ hàm tương thích cho component cũ trong giai đoạn chuyển.
- **Hoàn thành khi:** Home/list/detail dùng cùng một ánh xạ, tiền là số nguyên VND; không để từng trang đoán tên field.
- **Đối chiếu:** 4.1; **trạng thái:** Review pending.

#### BAO-07 — Trang danh sách, bộ lọc và phân trang

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `BAO-02`, `BAO-06`
- **Phạm vi file:** `my-app/src/pages/ProductsPage/`; `my-app/src/pages/TypeProductPage/`; `my-app/src/hooks/components/TypeProduct/`.
- **Thực hiện:** Dùng API BAO-05; lưu bộ lọc vào URL; phân trang FE phù hợp bộ dữ liệu demo, không bắt buộc đổi response chỉ để phân trang.
- **Hoàn thành khi:** Back/refresh giữ lọc; có reset lọc, trạng thái không có sách; card liên kết đúng chi tiết.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Review pending.

#### BAO-08 — Trang chi tiết sách tiếng Anh

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 31/10/2026.
- **Phụ thuộc:** `BAO-06`, `KHOI-08`
- **Phạm vi file:** `my-app/src/pages/ProductDetailsPage/`; `my-app/src/hooks/components/ProductDetailComponent/`.
- **Thực hiện:** Hiển thị trình độ/kỹ năng/vai trò/thời lượng/ngôn ngữ; gọi CartService do Khôi cung cấp khi thêm một sách; đưa CTA tạo combo tới Phong.
- **Hoàn thành khi:** Giá/tồn kho đúng; hết hàng không thêm; quantity nguyên dương; không tự viết API giỏ khác với Khôi.
- **Đối chiếu:** 3.1;4.1;idea6.2; **trạng thái:** Integration pending.

#### BAO-09 — Trang chủ và điều hướng giá trị sản phẩm

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `BAO-02`, `BAO-06`
- **Phạm vi file:** `my-app/src/pages/HomePage/`; `my-app/src/hooks/components/SliderComponent/`; `my-app/src/assets/images/studyshelf/`.
- **Thực hiện:** Đổi nội dung sang sách tiếng Anh, giải thích chọn combo theo mục tiêu/ngân sách; dùng sách thật từ API thay card giả.
- **Hoàn thành khi:** CTA dẫn tới khảo sát; có danh mục và giá sách; không quảng bá AI hay cam kết tăng điểm học tập.
- **Đối chiếu:** 3.1;5; **trạng thái:** Review pending.

#### BAO-10 — Quản trị sách cơ bản

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `BAO-04`, `BAO-05`
- **Phạm vi file:** `my-app/src/hooks/components/AdminProduct/`; `Back-end/src/controllers/authorController.js`; `Back-end/src/controllers/categoryController.js`; `Back-end/src/models/authorModel.js`; `Back-end/src/routes/authorRoutes.js`; `Back-end/src/routes/categoryRoutes.js`.
- **Thực hiện:** Tái sử dụng CRUD sách/tác giả/danh mục, giá, trạng thái. Không thêm form metadata học tập vào cùng file: Phong có tab/component riêng. Tồn kho quản trị phải theo giao thức KHOI-06.
- **Hoàn thành khi:** Admin tạo/sửa/ẩn sách; giá sai bị chặn tại BE; user thường nhận 403; ẩn sách không phá đơn cũ.
- **Đối chiếu:** 4.1; **trạng thái:** Integration pending.

#### BAO-11 — Tài liệu UI/UX và nguyên tắc thiết kế

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `BAO-07`, `BAO-08`, `KHOI-15`
- **Phạm vi file:** `docs/report/03-ui-ux.md`; `docs/ui/screenshots/`.
- **Thực hiện:** Chụp đủ 5 trang bắt buộc; giải thích layout, điều hướng, màu, typography, usability, accessibility bằng ví dụ thực tế.
- **Hoàn thành khi:** Ảnh khớp bản đang chạy; nêu responsive, label, focus, lỗi form; tài liệu sẵn để ghép vào báo cáo.
- **Đối chiếu:** 3.1;3.2; **trạng thái:** Runtime evidence pending.

#### BAO-12 — Tích hợp router và menu admin

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-02`, `PHONG-15`, `PHONG-16`
- **Phạm vi file:** `my-app/src/Routes/index.js`; `my-app/src/pages/AdminPage/AdminPage.jsx`.
- **Thực hiện:** Bảo là người duy nhất đăng ký trang Phong và tab AdminLearningMetadata. Khôi giữ các đường dẫn thương mại cũ; Phong giữ App.js và Redux store. Nhận export/props qua PR, không sửa nội dung trang Khôi/Phong.
- **Hoàn thành khi:** Đi được catalog → khảo sát → combo → cart và vào đúng tab admin; refresh route không mất trang sau deploy.
- **Đối chiếu:** 4.1;5; **trạng thái:** Integration pending.

#### BAO-13 — Responsive và accessibility phần cửa hàng

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 07/11/2026.
- **Phụ thuộc:** `BAO-07`, `BAO-08`, `BAO-09`, `BAO-12`
- **Phạm vi file:** `my-app/src/pages/HomePage/`; `my-app/src/pages/ProductsPage/`; `my-app/src/hooks/components/ProductDetailComponent/`; `docs/ui/accessibility-check.md`.
- **Thực hiện:** Kiểm tra các trang Bảo ở 375/768/1440px, bàn phím, label và thông báo lỗi. Bảo cung cấp checklist; Khôi/Phong tự sửa CSS của phần mình.
- **Hoàn thành khi:** Không tràn ngang; lọc dùng được trên mobile; tương phản/focus/label đạt checklist đã chốt.
- **Đối chiếu:** 3.2;5; **trạng thái:** Runtime verification pending.

#### BAO-14 — Giữ hoặc ẩn wishlist, lịch sử, đánh giá cũ

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `BAO-06`, `BAO-12`
- **Phạm vi file:** `my-app/src/pages/WishlistPage/`; `my-app/src/pages/HistoryPage/`; `my-app/src/pages/ReviewPage/`; `my-app/src/hooks/components/ReviewSection/`.
- **Thực hiện:** Kiểm tra tương thích DTO; giữ khi chạy đúng, hoặc ẩn entry chưa hoàn thiện. Khôi sửa quyền API nếu phát hiện, Bảo không sửa middleware.
- **Hoàn thành khi:** Không có link chết/console crash do đổi tên field; không tính tính năng ẩn là đã bàn giao.
- **Đối chiếu:** 4.1; **trạng thái:** Runtime verification pending.

#### BAO-15 — Trạng thái lỗi và kiểm tra điều hướng xuyên module

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `BAO-12`, `KHOI-15`, `PHONG-18`
- **Phạm vi file:** `docs/qa/navigation.md`; `my-app/src/pages/NotFoundPage/`.
- **Thực hiện:** Kiểm tra 401/403/404, API tắt, giỏ rỗng, hồ sơ chưa đủ; lập ticket đúng owner khi lỗi thuộc Khôi/Phong.
- **Hoàn thành khi:** Không blank screen; có thông báo và đường quay lại; mỗi lỗi có owner, bước tái hiện và ảnh.
- **Đối chiếu:** 4.1; **trạng thái:** Integration verification pending.

#### BAO-16 — Kiểm thử hồi quy storefront và bàn giao FE

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `BAO-10`, `BAO-13`, `BAO-14`, `BAO-15`
- **Phạm vi file:** `my-app/src/__tests__/catalog/`; `docs/qa/storefront.md`; `my-app/src/App.test.js`.
- **Thực hiện:** Thay test CRA mẫu; kiểm tra tìm/lọc, chi tiết, auth/refresh và role route bằng test có giá trị; lưu kết quả build.
- **Hoàn thành khi:** Build FE qua; test hành vi quan trọng qua; không chỉ snapshot hoặc kiểm tra chữ cố định; không chạy dịch vụ thay người dùng.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Runtime verification pending.

### Khôi — Hợp đồng API, giao dịch và vận hành

#### KHOI-01 — Runner migration và nền kiểm thử backend

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `Back-end/scripts/migrate.js`; `Back-end/migrations/000_migration_history.sql`; `Back-end/package.json`; `Back-end/package-lock.json`.
- **Thực hiện:** Tạo migration theo thứ tự và ghi lịch sử; dựng cách chạy test backend. Mỗi người có file SQL riêng, Khôi giữ runner và danh sách thứ tự.
- **Hoàn thành khi:** Chạy lần hai không áp dụng lại migration; không DROP database; Bảo/Phong biết cách tạo migration và test fixture.
- **Đối chiếu:** 4.2; **trạng thái:** Implementation complete; MySQL migration verification pending.

#### KHOI-02 — HTTP client và hợp đồng FE dùng chung

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `my-app/src/Services/httpClient.js`; `docs/API-CONTRACT.md`.
- **Thực hiện:** Tạo một axios client có base URL, token và cách đọc lỗi; chốt DTO với Bảo/Phong. Bảo/Phong tạo service module riêng nhưng không sửa client chung.
- **Hoàn thành khi:** Có mock response mẫu cho catalog/cart/recommendation; lỗi có code và chuỗi error; không buộc chờ BE mới dựng được UI.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

#### KHOI-03 — Khóa JWT và xác thực backend

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/src/controllers/authController.js`; `Back-end/src/middleWare/authMiddleware.js`; `Back-end/.env.example`; `Back-end/.env.docker.example`.
- **Thực hiện:** Đọc secret từ môi trường, phân biệt token mục đích; validate login/register; sửa trả connection/rollback nhánh trùng tài khoản.
- **Hoàn thành khi:** Thiếu secret báo cấu hình rõ; sai mật khẩu 401; token hết hạn/tamper bị từ chối; đăng ký trùng không làm kẹt transaction.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; runtime verification pending.

#### KHOI-04 — Hồ sơ, quyền người dùng và vô hiệu hóa reset cũ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 26/10/2026.
- **Phụ thuộc:** `KHOI-03`
- **Phạm vi file:** `Back-end/src/controllers/userController.js`; `Back-end/src/routes/userRoutes.js`; `Back-end/src/routes/authRoutes.js`; `my-app/src/hooks/components/AdminUser/`.
- **Thực hiện:** Bảo vệ hồ sơ và admin user; tắt endpoint reset chưa xác minh email, thống nhất với BAO-03. Chưa xây dịch vụ email trong MVP.
- **Hoàn thành khi:** Không sửa/xóa hồ sơ người khác; buyer không tự cấp admin; endpoint quên mật khẩu cũ không phát token truy cập.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; role/browser verification pending.

#### KHOI-05 — Chặn đường API cũ bỏ qua kiểm tra quyền

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-03`, `KHOI-04`
- **Phạm vi file:** `Back-end/src/routes/orderRoutes.js`; `Back-end/src/routes/paymentRoutes.js`; `Back-end/src/routes/shippingRoutes.js`; `Back-end/src/routes/reviewRoutes.js`; `Back-end/src/routes/wishlistRoutes.js`; `Back-end/src/controllers/reviewController.js`; `Back-end/src/controllers/wishlistController.js`.
- **Thực hiện:** Lập danh sách mutation route; giới hạn order/payment/shipping theo chủ sở hữu/vai trò; sửa hoặc tắt route legacy có thể bypass checkout mới.
- **Hoàn thành khi:** Thay orderId/userId của người khác nhận 403/404; buyer không tự đánh dấu đã giao/đã trả; quyền phải kiểm ở BE.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

#### KHOI-06 — Migration giao dịch, định danh và tồn kho

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 26/10/2026.
- **Phụ thuộc:** `KHOI-01`
- **Phạm vi file:** `Back-end/migrations/020_commerce.sql`; `docs/contracts/order-state.md`; `Back-end/src/services/stockService.js`.
- **Thực hiện:** Thêm snapshot tiền/giao hàng, khóa idempotency và cơ chế lấy đúng order/payment ID; thống nhất trigger trừ kho. Định nghĩa stockService.adjustStock để admin Bảo dùng. Chừa source_bundle_id nullable trên Cart_Item/Order_Detail; C040 thêm liên kết sau khi bảng bundle tồn tại.
- **Hoàn thành khi:** Không dùng SELECT latest để lấy ID; một đơn chỉ trừ kho một lần; cập nhật stock có khóa/kiểm tra, không ghi đè số lượng đang bị checkout trừ.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; MySQL migration verification pending.

#### KHOI-07 — Một dịch vụ tính giá dùng chung

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `KHOI-06`
- **Phạm vi file:** `Back-end/src/services/pricingService.js`.
- **Thực hiện:** Tính tiền VND nguyên từ Book hiện tại, coupon hợp lệ và shipping option; công bố hàm cho Phong dùng giá combo. MVP không cộng chồng ưu đãi combo và coupon.
- **Hoàn thành khi:** Cùng input cho cùng kết quả ở preview/checkout; không tin amount do FE gửi; coupon hết hạn/ngưỡng/tổng âm xử lý đúng.
- **Đối chiếu:** 4.1;idea6.7; **trạng thái:** Implementation complete; pricing integration verification pending.

#### KHOI-08 — API giỏ hàng và cập nhật số lượng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `KHOI-06`, `KHOI-07`
- **Phạm vi file:** `Back-end/src/controllers/cartController.js`; `Back-end/src/models/cartModel.js`; `Back-end/src/routes/cartRoutes.js`; `my-app/src/Services/CartService.js`.
- **Thực hiện:** Thêm PATCH quantity tuyệt đối, validate integer>0, tồn kho và quyền; chuẩn hóa CartDTO; xử lý race thêm cùng sách.
- **Hoàn thành khi:** Không nối chuỗi quantity; không thêm vượt kho; không sửa item người khác; giỏ rỗng trả cấu trúc thống nhất.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; API integration verification pending.

#### KHOI-09 — API thêm cả combo vào giỏ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 03/11/2026.
- **Phụ thuộc:** `KHOI-08`, `PHONG-14`
- **Phạm vi file:** `Back-end/src/services/cartBundleService.js`; `Back-end/src/controllers/cartController.js`; `my-app/src/Services/CartService.js`.
- **Thực hiện:** Nhận bundleId thuộc user; đọc các bookId đã lưu từ Phong và kiểm lại giá/tồn kho; thêm toàn bộ trong transaction, chống double click qua request key.
- **Hoàn thành khi:** Một sách hết hàng thì toàn combo không được thêm dở; user Bảo không thêm bundle riêng của user Khôi; retry cùng request không nhân đôi.
- **Đối chiếu:** 4.1;idea6.6; **trạng thái:** Implementation complete; bundle checkout integration pending.

#### KHOI-10 — Giao diện giỏ hàng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `KHOI-08`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/CartPage/`; `my-app/src/hooks/components/CartComponent/`.
- **Thực hiện:** Giữ trang cũ, thêm tăng/giảm qty đúng API, xóa, subtotal server; dùng theme Bảo; lưu đường tiếp tục checkout.
- **Hoàn thành khi:** Tổng tiền cập nhật sau mỗi thay đổi; hết hàng/giỏ rỗng có xử lý; không tự tính giá là nguồn quyết định thanh toán.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Implementation complete; browser verification pending.

#### KHOI-11 — Quote checkout, mã giảm giá, lựa chọn giao hàng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `KHOI-07`, `KHOI-08`
- **Phạm vi file:** `Back-end/src/controllers/checkoutController.js`; `Back-end/src/routes/checkoutRoutes.js`; `Back-end/src/controllers/couponController.js`; `Back-end/src/routes/couponRoutes.js`; `my-app/src/Services/CheckoutService.js`.
- **Thực hiện:** GET shipping options; POST checkout/quote từ giỏ server + shippingOptionId + coupon. Ít nhất 2 lựa chọn demo có phí/ETA và không giả là tích hợp hãng thật.
- **Hoàn thành khi:** Quote trả subtotal/discount/shipping/total; coupon sai bị từ chối; đổi phương thức giao nhận tính lại; ngày demo còn hiệu lực.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; MySQL integration pending.

#### KHOI-12 — Tạo checkout nguyên tử và chống đặt trùng

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `KHOI-06`, `KHOI-11`
- **Phạm vi file:** `Back-end/src/services/checkoutService.js`; `Back-end/src/controllers/checkoutController.js`; `Back-end/src/controllers/orderController.js`.
- **Thực hiện:** Khóa dòng cần thiết trong transaction, đọc lại giá/kho; tạo order/detail/shipping/payment pending và xóa giỏ cùng transaction; lấy ID đúng request.
- **Hoàn thành khi:** Hai người mua cuốn cuối chỉ một đơn thành công; lỗi giữa chừng rollback; giá cũ không thanh toán im lặng; retry không tạo hai đơn.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; isolated MySQL concurrency, rollback, and idempotency verified.

#### KHOI-13 — Thanh toán mô phỏng có trạng thái rõ

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 03/11/2026.
- **Phụ thuộc:** `KHOI-12`, `KHOI-05`
- **Phạm vi file:** `Back-end/src/controllers/paymentController.js`; `Back-end/src/routes/paymentRoutes.js`; `Back-end/src/services/paymentService.js`.
- **Thực hiện:** Hỗ trợ COD và simulated success/failure/cancel; tách pay status khỏi order status; server xác nhận số tiền và chủ sở hữu, không dùng payStatus tự do từ FE.
- **Hoàn thành khi:** Demo thành công/thất bại/hủy hiển thị đúng; không đánh dấu trả tiền hai lần; đơn chưa trả không hiện paid; UI ghi rõ mô phỏng.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; runtime integration pending.

#### KHOI-14 — Trạng thái đơn, giao hàng và hoàn kho khi hủy

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `KHOI-12`, `KHOI-13`
- **Phạm vi file:** `Back-end/src/controllers/orderController.js`; `Back-end/src/controllers/shippingController.js`; `Back-end/src/routes/orderRoutes.js`; `Back-end/src/routes/shippingRoutes.js`.
- **Thực hiện:** Áp dụng bảng chuyển trạng thái; buyer chỉ hủy khi cho phép; admin xác nhận/xử lý/giao/hoàn tất; hủy hoàn kho một lần; giữ lịch sử thay xóa dây chuyền.
- **Hoàn thành khi:** Không nhảy lùi sai trạng thái; cancel lặp không cộng kho lại; xóa shipping không kéo theo xóa order/payment.
- **Đối chiếu:** 4.1;idea6.8; **trạng thái:** Implementation complete; MySQL cancellation and exactly-once inventory restoration verified.

#### KHOI-15 — Giao diện checkout và kết quả thanh toán

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `KHOI-10`, `KHOI-11`, `KHOI-12`, `KHOI-13`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/OrderPage/`; `my-app/src/Services/CheckoutService.js`.
- **Thực hiện:** Form địa chỉ, 2 shipping options, coupon, COD/demo; một hành động tạo checkout, xử lý PRICE_CHANGED/OUT_OF_STOCK và kết quả.
- **Hoàn thành khi:** Không còn chuỗi 3 request rời tạo order/shipping/payment từ FE; thất bại có cách thử lại; bấm đôi không tạo hai đơn.
- **Đối chiếu:** 3.1;4.1; **trạng thái:** Implementation complete; browser verification pending.

#### KHOI-16 — Giao diện đơn hàng của buyer và admin

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `KHOI-14`, `BAO-02`
- **Phạm vi file:** `my-app/src/pages/MyOrderPage/`; `my-app/src/pages/OrderDetailPage/`; `my-app/src/hooks/components/AdminOrder/`; `my-app/src/hooks/components/AdminShipping/`.
- **Thực hiện:** Hiển thị snapshot tiền/trạng thái, thao tác hợp lệ theo role. Khôi chỉ sửa nội dung component, Bảo tích hợp menu AdminPage.
- **Hoàn thành khi:** Buyer thấy đúng đơn; admin cập nhật được quy trình; trạng thái payment/shipping/order không trộn; mobile dùng được.
- **Đối chiếu:** 4.1; **trạng thái:** Implementation complete; browser verification pending.

#### KHOI-17 — Kiểm thử hồi quy giao dịch và bảo mật

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `KHOI-09`, `KHOI-15`, `KHOI-16`
- **Phạm vi file:** `Back-end/tests/commerce/`; `Back-end/tests/auth/`; `docs/qa/commerce.md`.
- **Thực hiện:** Test quyền, giá, coupon, stock race, rollback, idempotency và hủy; phối hợp Bảo/Phong chạy chuỗi từ combo tới đơn.
- **Hoàn thành khi:** Có bằng chứng case thất bại đúng; không chỉ test happy path; dữ liệu test riêng; không xóa database demo để chạy test.
- **Đối chiếu:** 4.1; **trạng thái:** Backend regression and isolated MySQL checkout tests passed; combo-to-order browser verification pending.

#### KHOI-18 — Cấu hình deploy và healthcheck

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `KHOI-03`, `KHOI-12`
- **Phạm vi file:** `Back-end/src/index.js`; `Back-end/src/config/db.js`; `compose.yaml`; `Dockerfile`; `.github/workflows/`; `package.json`; `package-lock.json`; `Back-end/package.json`; `Back-end/package-lock.json`; `my-app/package.json`; `my-app/package-lock.json`.
- **Thực hiện:** Tách app/listen nếu cần test; health live/ready và CORS theo FE URL; config production/start phù hợp, phương án hosting có dự toán. Không tự publish bằng tài khoản khác.
- **Hoàn thành khi:** Health phân biệt kết nối/schema; refresh FE route có cấu hình hosting; bí mật qua env; chỉ người dùng chủ tài khoản tự chạy/deploy theo hướng dẫn.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Container images built and Compose validated; public hosting awaits user approval.

#### KHOI-19 — Triển khai demo và kiểm tra từ máy sạch

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `KHOI-17`, `KHOI-18`, `BAO-16`, `PHONG-20`
- **Phạm vi file:** `docs/deployment/`; `docs/qa/deployed-demo.md`.
- **Thực hiện:** Khôi chịu trách nhiệm một URL demo có FE/BE/MySQL, migration đúng thứ tự; ghi bước tạo/cập nhật/demo user. Kiểm tra clone mới trên môi trường được nhóm cho phép.
- **Hoàn thành khi:** Mở URL từ máy khác, mua được sách đơn và combo; cài bằng README không cần file riêng trên máy cũ; lưu bằng chứng.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Blocked: hosting provider/account and deployment approval required.

#### KHOI-20 — Hướng dẫn chạy và đóng gói source/database

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `KHOI-19`
- **Phạm vi file:** `README.md`; `docs/deployment/install.md`; `Back-end/BookHubVN.sql`.
- **Thực hiện:** Cập nhật README, migration/seed và dữ liệu mẫu bàn giao; Khôi là người duy nhất chỉnh script SQL gốc khi cần. Bản cài mới dùng base SQL + migrations + seed; không nhập lặp migration vào snapshot rồi áp lại.
- **Hoàn thành khi:** Clone mới → cấu hình mẫu → DB → FE/BE chạy; không yêu cầu .env thật hoặc node_modules; không dùng DROP để cập nhật dữ liệu cần giữ.
- **Đối chiếu:** 4.2; **trạng thái:** Installation guide implemented; clean-machine deployment verification pending.

### Phong — Phiên FE, dữ liệu học tập, lộ trình và combo

#### PHONG-01 — Chốt quy tắc và hợp đồng dữ liệu học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 2 giờ; **mốc dự kiến:** 23/10/2026.
- **Phụ thuộc:** Không có; có thể khởi động ngay.
- **Phạm vi file:** `docs/contracts/recommendation-rules.md`.
- **Thực hiện:** Định nghĩa level/goal/skills/topic, ngân sách tiền sách chưa gồm phí ship, đơn vị thời lượng; chấm T/L/K/R/B cụ thể; chốt phạm vi 2 goal đầu và trạng thái kết quả.
- **Hoàn thành khi:** Bảo/Khôi cùng hiểu input/output; giải thích các trọng số chỉ là baseline; có 3 ví dụ tính tay trước khi viết thuật toán.
- **Đối chiếu:** 5;idea7;idea8; **trạng thái:** Todo.

#### PHONG-02 — Đồng bộ phiên đăng nhập trên FE

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 4 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `KHOI-02`, `KHOI-03`
- **Phạm vi file:** `my-app/src/App.js`; `my-app/src/index.js`; `my-app/src/context/AuthContext.jsx`; `my-app/src/redux/slide/userSlide.js`; `my-app/src/pages/SignInPage/`; `my-app/src/pages/SignUpPage/`; `my-app/src/redux/store.js`.
- **Thực hiện:** Chọn Redux làm nguồn phiên chính; gỡ hoặc biến AuthContext thành adapter; ánh xạ User_ID sang user.id. Giữ login/register đang có và xử lý hết hạn token.
- **Hoàn thành khi:** Đăng nhập, refresh, logout, token hết hạn đều nhất quán; không có hai cờ admin khác nhau; lỗi đăng ký hiển thị đúng.
- **Đối chiếu:** 4.1; **trạng thái:** Todo.

#### PHONG-03 — Migration metadata, hồ sơ, lộ trình và combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 3 giờ; **mốc dự kiến:** 24/10/2026.
- **Phụ thuộc:** `KHOI-01`, `PHONG-01`
- **Phạm vi file:** `Back-end/migrations/030_learning.sql`.
- **Thực hiện:** Thêm bảng metadata/goal/skill/topic, tiên quyết, profile, path/step, session/bundle/items; giữ Book_ID cũ và FK rõ; không đổi giá/kho schema của Bảo/Khôi.
- **Hoàn thành khi:** Migration chạy sau 010/020 không xóa bảng cũ; loại chu trình và metadata thiếu có cơ chế kiểm tra; tiền và thời lượng có đơn vị.
- **Đối chiếu:** idea7;idea11; **trạng thái:** Todo.

#### PHONG-04 — Repository metadata và API danh mục học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 25/10/2026.
- **Phụ thuộc:** `PHONG-03`
- **Phạm vi file:** `Back-end/src/models/learningMetadataModel.js`; `Back-end/src/controllers/learningMetadataController.js`; `Back-end/src/routes/learningMetadataRoutes.js`.
- **Thực hiện:** Cung cấp taxonomy và hàm getMetadataForBooks(bookIds) cho Bảo; read/write metadata riêng với quyền admin. Không sửa bookControler.
- **Hoàn thành khi:** Bảo ghép được metadata khi đọc sách; user thường không sửa metadata; field thiếu trả lỗi chi tiết.
- **Đối chiếu:** 4.1;idea6.9; **trạng thái:** Todo.

#### PHONG-05 — Bộ sách tiếng Anh mẫu có căn cứ

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `BAO-04`, `PHONG-03`
- **Phạm vi file:** `Back-end/seeds/030_english_books.sql`; `docs/data/english-books.csv`; `docs/data/sources.md`.
- **Thực hiện:** Chuẩn bị tối thiểu 30 đầu sách/edition cho 2 goal ưu tiên; đủ mức giá/kỹ năng/trình độ. Ghi nguồn metadata, giá/thời lượng nào là giả định demo; phối hợp Bảo nhập ảnh/quyền dùng.
- **Hoàn thành khi:** Seed lặp không nhân đôi; mỗi sách dùng để đề xuất đủ tag, vai trò, thời lượng và stock; không bịa dữ liệu nghiên cứu/giá nhập.
- **Đối chiếu:** 4.1;5; **trạng thái:** Todo.

#### PHONG-06 — Lộ trình mẫu và dữ liệu tiên quyết

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 27/10/2026.
- **Phụ thuộc:** `PHONG-03`, `PHONG-05`
- **Phạm vi file:** `Back-end/seeds/031_learning_paths.sql`; `docs/data/learning-paths.md`.
- **Thực hiện:** Thiết kế tối thiểu 2 mẫu lộ trình cho 2 goal ưu tiên, mỗi mẫu có giai đoạn và kỹ năng; tiên quyết được kiểm duyệt, không tự tạo nội dung AI.
- **Hoàn thành khi:** Có thứ tự học hợp lý và giải thích; phát hiện vòng/ID không tồn tại; không hứa đảm bảo đầu ra trình độ.
- **Đối chiếu:** idea6.3;idea8.4; **trạng thái:** Todo.

#### PHONG-07 — Quản trị metadata học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-04`, `PHONG-06`, `BAO-02`
- **Phạm vi file:** `my-app/src/hooks/components/AdminLearningMetadata/`; `my-app/src/Services/LearningMetadataService.js`.
- **Thực hiện:** Component/tab riêng cho level/goal/skill/topic/stage/role/duration/prerequisite; BAO-10 giữ giá/tồn kho/thông tin bán sách.
- **Hoàn thành khi:** Admin cập nhật metadata rồi đề xuất phản ánh thay đổi; cấm chu trình; export component và props để BAO-12 đăng ký menu.
- **Đối chiếu:** 4.1;idea6.9; **trạng thái:** Todo.

#### PHONG-08 — API lưu hồ sơ học tập

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 28/10/2026.
- **Phụ thuộc:** `PHONG-03`, `KHOI-03`
- **Phạm vi file:** `Back-end/src/controllers/learningProfileController.js`; `Back-end/src/routes/learningProfileRoutes.js`; `Back-end/src/models/learningProfileModel.js`.
- **Thực hiện:** Một profile/user trong MVP; lưu goal/level/skills/language/duration/dailyMinutes/budget/completedBookIds; chỉ lấy userId từ token.
- **Hoàn thành khi:** Lưu/đọc đúng user; validate budget/thời lượng; không dùng hồ sơ học tập để sửa User/isAdmin.
- **Đối chiếu:** idea6.1; **trạng thái:** Todo.

#### PHONG-09 — Lọc ứng viên và xử lý đầu vào không khả thi

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 29/10/2026.
- **Phụ thuộc:** `PHONG-04`, `PHONG-05`, `PHONG-06`
- **Phạm vi file:** `Back-end/src/services/recommendation/filterCandidates.js`.
- **Thực hiện:** Lọc sách ẩn/hết hàng/ngôn ngữ/goal, xét trình độ theo giai đoạn; xác định thiếu dữ liệu/ngân sách/thời gian. Không loại sớm sách chỉ thiếu tiên quyết có thể học trong combo.
- **Hoàn thành khi:** Mỗi điều kiện có case đúng/sai; input sai là 400; dữ liệu không có lời giải được giải thích, không báo lỗi server chung.
- **Đối chiếu:** 5;idea8.1;idea8.5; **trạng thái:** Todo.

#### PHONG-10 — Chấm điểm sách và giải thích

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-01`, `PHONG-09`
- **Phạm vi file:** `Back-end/src/services/recommendation/scoreBooks.js`; `Back-end/src/config/recommendationRules.js`.
- **Thực hiện:** Dùng baseline 0.35T+0.25L+0.20K+0.10R+0.10B, định nghĩa thang 0..100 và tie-break ổn định; lý do tạo từ rule/metadata.
- **Hoàn thành khi:** Cùng input cùng output; có đối chiếu tính tay; không gắn nhãn AI/ML hoặc phần trăm tăng trình độ.
- **Đối chiếu:** 5;idea8.2; **trạng thái:** Todo.

#### PHONG-11 — Chọn combo theo ngân sách và độ bổ trợ

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 01/11/2026.
- **Phụ thuộc:** `PHONG-10`, `PHONG-12`, `KHOI-07`
- **Phạm vi file:** `Back-end/src/services/recommendation/selectBundle.js`.
- **Thực hiện:** Chọn tập sách với giá hiện tại, giới hạn số cuốn, coverage và giảm trùng topic/role; tính chi phí phần tiên quyết; xử lý không có combo đủ điều kiện.
- **Hoàn thành khi:** Tổng tiền sách không vượt budget, không lấy trùng sách, không chọn tham lam theo điểm riêng đơn thuần; mô tả giới hạn heuristic.
- **Đối chiếu:** 5;idea6.5;idea8.3; **trạng thái:** Todo.

#### PHONG-12 — Đóng tiên quyết và sắp xếp lộ trình

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 30/10/2026.
- **Phụ thuộc:** `PHONG-06`, `PHONG-09`
- **Phạm vi file:** `Back-end/src/services/recommendation/prerequisites.js`.
- **Thực hiện:** Tính prerequisite closure theo sách đã học và sách chọn, topo sort, phát hiện cycle; cộng giá/thời lượng prerequisite trước khi duyệt ngân sách.
- **Hoàn thành khi:** Không trả combo hợp lệ khi thiếu prerequisite; sách nền xuất hiện trước sách phụ thuộc; cycle bị chặn có lý do.
- **Đối chiếu:** 5;idea8.4; **trạng thái:** Todo.

#### PHONG-13 — Đánh giá lại combo và tìm sách thay thế

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-11`
- **Phạm vi file:** `Back-end/src/services/recommendation/evaluateBundle.js`.
- **Thực hiện:** Dùng cùng bộ quy tắc khi xóa/thay sách; gợi ý alternatives còn hàng; tính lại coverage/budget/duration/prerequisite.
- **Hoàn thành khi:** Không âm thầm tự thêm sách ngoài lựa chọn; sửa làm combo thiếu điều kiện phải báo rõ; chỉ lưu khi hard constraints hợp lệ.
- **Đối chiếu:** 5;idea6.6; **trạng thái:** Todo.

#### PHONG-14 — API tạo/lưu/đọc combo và session

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-08`, `PHONG-11`, `PHONG-13`
- **Phạm vi file:** `Back-end/src/controllers/recommendationController.js`; `Back-end/src/routes/recommendationRoutes.js`; `Back-end/src/models/bundleModel.js`; `Back-end/src/services/bundleService.js`.
- **Thực hiện:** Lưu input/rules version/initial selection/current selection; API generate/read/preview/update/reset/alternatives; cung cấp loadBundleForUser cho KHOI-09.
- **Hoàn thành khi:** Không truy cập bundle người khác; reset đúng bản đầu; server không tin giá/score từ FE; trạng thái COMPLETE/PARTIAL/NONE rõ.
- **Đối chiếu:** 5;idea6.5;idea6.6; **trạng thái:** Todo.

#### PHONG-15 — Giao diện khảo sát nhu cầu và profile

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 31/10/2026.
- **Phụ thuộc:** `PHONG-01`, `BAO-02`, `KHOI-02`, `PHONG-08`
- **Phạm vi file:** `my-app/src/pages/LearningProfilePage/`; `my-app/src/pages/RecommendationPage/`; `my-app/src/Services/LearningProfileService.js`.
- **Thực hiện:** Form mục tiêu/trình độ/kỹ năng/ngân sách/ngôn ngữ/thời gian; lưu profile, gọi tạo đề xuất; làm với fixture khi BE chưa xong.
- **Hoàn thành khi:** Không mất input khi lỗi; validate đơn vị; login quay lại đúng trang; export trang cho BAO-12 nối route.
- **Đối chiếu:** 3.1;5; **trạng thái:** Todo.

#### PHONG-16 — Giao diện kết quả combo và lộ trình

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 02/11/2026.
- **Phụ thuộc:** `PHONG-15`, `PHONG-14`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`; `my-app/src/Services/RecommendationService.js`.
- **Thực hiện:** Hiển thị sách/lý do/coverage/thứ tự/thời lượng/giá và ngân sách; render đầy đủ COMPLETE/PARTIAL/NONE.
- **Hoàn thành khi:** Không gọi PARTIAL là đạt đủ mục tiêu; phí ship chưa tính được ghi rõ; có hướng giảm yêu cầu/thay đổi budget.
- **Đối chiếu:** 5;idea6.5; **trạng thái:** Todo.

#### PHONG-17 — Tương tác thay/xóa/khôi phục combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2.5 giờ; **mốc dự kiến:** 04/11/2026.
- **Phụ thuộc:** `PHONG-13`, `PHONG-16`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`; `my-app/src/Services/RecommendationService.js`.
- **Thực hiện:** Gọi preview/alternatives/update/reset của Phong; chặn hiển thị phản hồi cũ khi người dùng đổi liên tiếp; không tự tính lại bằng quy tắc khác ở FE.
- **Hoàn thành khi:** Mọi thao tác cập nhật tổng/coverage/lộ trình; bỏ tiên quyết bị phát hiện; khôi phục giống bản đầu.
- **Đối chiếu:** 5;idea6.6; **trạng thái:** Todo.

#### PHONG-18 — Nút thêm combo vào giỏ và xác nhận kết quả

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `PHONG-17`, `KHOI-09`
- **Phạm vi file:** `my-app/src/pages/BundlePage/`; `my-app/src/components/recommendation/`.
- **Thực hiện:** Chỉ gọi CartService KHOI-09; xử lý hết kho/đổi giá; đưa sang cart sau thành công, cập nhật cart counter theo cơ chế Bảo công bố.
- **Hoàn thành khi:** Một lần thao tác tạo đúng các dòng giỏ; bấm đôi không nhân đôi; lỗi giữa chừng không báo thành công.
- **Đối chiếu:** 4.1;5; **trạng thái:** Todo.

#### PHONG-19 — Ghi sự kiện đo tính năng đề xuất

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 05/11/2026.
- **Phụ thuộc:** `PHONG-14`, `PHONG-16`, `KHOI-12`
- **Phạm vi file:** `Back-end/src/controllers/analyticsController.js`; `Back-end/src/routes/analyticsRoutes.js`; `Back-end/migrations/040_recommendation_events.sql`; `my-app/src/Services/AnalyticsService.js`.
- **Thực hiện:** Ghi survey_completed/recommendation_generated/bundle_accepted; KHOI-06/KHOI-12 lưu source_bundle_id trong Cart_Item/Order_Detail, Phong nối bundle/session để đo kết quả. Không tin purchase event từ FE.
- **Hoàn thành khi:** Sự kiện có request/session ID chống đếm lại khi refresh; KPI đơn lấy từ dữ liệu server và định nghĩa last-touch rõ; nêu giới hạn dữ liệu demo.
- **Đối chiếu:** 2.4;5;idea15; **trạng thái:** Todo.

#### PHONG-20 — Kiểm thử thuật toán và luồng combo

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P0; **ước lượng:** 3.5 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `PHONG-11`, `PHONG-12`, `PHONG-13`, `PHONG-18`, `PHONG-19`
- **Phạm vi file:** `Back-end/tests/recommendation/`; `my-app/src/__tests__/recommendation/`; `docs/qa/recommendation.md`.
- **Thực hiện:** Ít nhất 20 hồ sơ xác định trước, bao gồm budget thấp/đúng biên/hết hàng/thiếu skill/cycle/time; dùng liệt kê tổ hợp nhỏ làm baseline nếu đủ thời gian.
- **Hoàn thành khi:** Hard constraints đạt cho mọi kết quả hợp lệ; ghi coverage, overlap, runtime; test không chỉ chép lại công thức từ code.
- **Đối chiếu:** 5;idea15; **trạng thái:** Todo.

#### PHONG-21 — Báo cáo kết quả và giới hạn tính năng nâng cao

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `PHONG-20`
- **Phạm vi file:** `docs/report/05-advanced-features.md`; `docs/metrics/recommendation-results.csv`.
- **Thực hiện:** Giải thích tại sao combo giúp chọn/mua sách, kết quả test và người dùng thử; phân biệt số đo thật, fixture và dự báo.
- **Hoàn thành khi:** Có bằng chứng tái lập, không khẳng định tối ưu toàn cục hoặc hiệu quả học tập chưa đo; giải thích không dùng AI/ML.
- **Đối chiếu:** 5; **trạng thái:** Todo.

### Báo cáo, slide, video và hồ sơ nộp

#### R01 — Nghiên cứu đối thủ và kế hoạch marketing

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 06/11/2026.
- **Phụ thuộc:** `PHONG-01`
- **Phạm vi file:** `docs/report/01-market-research.md`; `docs/report/02-marketing.md`; `docs/research/`.
- **Thực hiện:** Thu thập nguồn đối thủ, khảo sát thật nếu thực hiện; định vị, kênh, acquisition/retention, funnel. Kết quả khách hàng dùng chung cho Phong viết BMC.
- **Hoàn thành khi:** Có nguồn và ngày truy cập; không gọi phỏng đoán là khảo sát; liên hệ CTA/ưu đãi với nhóm khách hàng đã chốt.
- **Đối chiếu:** 1.1;2.3; **trạng thái:** Draft review pending.

#### R02 — Doanh thu, định giá, chi phí và BEP

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 5 giờ; **mốc dự kiến:** 08/11/2026.
- **Phụ thuộc:** `PHONG-01`, `R01`, `KHOI-07`
- **Phạm vi file:** `docs/report/02-finance.md`; `docs/finance/financial-model.csv`.
- **Thực hiện:** Bán lẻ/combo, giá vốn/biến phí/định phí, giả định người mua/revenue/profit; 3 kịch bản và BEP tính theo cùng đơn vị; có tham khảo chi phí.
- **Hoàn thành khi:** Không dùng doanh thu làm lợi nhuận; ưu đãi trong báo cáo khớp code; dự báo tách số thực tế; có cách đo conversion/AOV/retention.
- **Đối chiếu:** 2.1;2.2;2.4; **trạng thái:** Todo.

#### R03 — Giới thiệu, SWOT, BMC và khả thi

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 4 giờ; **mốc dự kiến:** 09/11/2026.
- **Phụ thuộc:** `PHONG-01`, `R01`, `R02`
- **Phạm vi file:** `docs/report/01-project-and-bmc.md`.
- **Thực hiện:** Mô hình B2C, vấn đề, đối tượng, khác biệt, SWOT, 9 ô BMC; khả thi kỹ thuật và tài chính dùng số Khôi; ghi nguồn quy định cần áp dụng.
- **Hoàn thành khi:** Đủ từng ý Part 1; điểm mới không khẳng định độc quyền; hai ghi chú từ khóa của PDF được nhóm xác minh cách áp dụng.
- **Đối chiếu:** 1.1;1.2; **trạng thái:** Todo.

#### R04 — Mô tả triển khai và các cân nhắc bảo mật

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `KHOI-19`, `KHOI-20`
- **Phạm vi file:** `docs/report/04-implementation.md`.
- **Thực hiện:** Phân biệt framework cung cấp gì và nhóm tự làm gì, hosting, payment demo, delivery, source/database/install; mô tả biện pháp đã thực hiện.
- **Hoàn thành khi:** Tài liệu khớp URL/code; không ghi chức năng chưa có là đã hoàn thành; chi phí dùng chung R02.
- **Đối chiếu:** 4.1;4.2; **trạng thái:** Todo.

#### R05 — Ghép báo cáo PDF và slide

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 3 giờ; **mốc dự kiến:** 12/11/2026.
- **Phụ thuộc:** `BAO-11`, `R01`, `R02`, `R03`, `R04`, `PHONG-21`
- **Phạm vi file:** `docs/submission/report/`; `docs/submission/slides/`.
- **Thực hiện:** Bảo giữ một bản ghép, mỗi người viết chương riêng; kiểm tra rubric, thuật ngữ, sơ đồ, trích dẫn, bảng số và xuất PDF/slide.
- **Hoàn thành khi:** Đủ 5 phần và điểm; không còn nhận diện môn Database HK251; cả nhóm kiểm tra PDF/slide xuất cuối.
- **Đối chiếu:** Submission; **trạng thái:** Waiting chapter inputs.

#### R06 — Kịch bản và lời thoại video giới thiệu

- **Người làm:** Phong; **review:** Bảo; **ưu tiên:** P1; **ước lượng:** 1.5 giờ; **mốc dự kiến:** 10/11/2026.
- **Phụ thuộc:** `R01`, `PHONG-16`
- **Phạm vi file:** `docs/submission/video-script.md`.
- **Thực hiện:** Viết video giới thiệu sản phẩm/dịch vụ: vấn đề → khách hàng → giải pháp → lợi ích → CTA. Phân đoạn lời thoại Bảo/Khôi/Phong, không biến thành hướng dẫn click.
- **Hoàn thành khi:** Kịch bản mô tả giá trị sản phẩm; đúng yêu cầu video giới thiệu của đề; không hứa tính năng chưa triển khai.
- **Đối chiếu:** Submission; **trạng thái:** Todo.

#### R07 — Dựng video và nộp bộ hồ sơ

- **Người làm:** Bảo; **review:** Khôi; **ưu tiên:** P1; **ước lượng:** 2 giờ; **mốc dự kiến:** 13/11/2026.
- **Phụ thuộc:** `R05`, `R06`, `KHOI-19`
- **Phạm vi file:** `docs/submission/checklist.md`; `docs/submission/video/`.
- **Thực hiện:** Bảo ghép đoạn quay của từng người, kiểm tra âm thanh/link/quyền truy cập; tập hợp report PDF/source/database/slide/video.
- **Hoàn thành khi:** Mở được trên thiết bị khác, URL demo và repo đúng; checklist có người kiểm tra; chốt trước hạn 14/11 23:59.
- **Đối chiếu:** Submission; **trạng thái:** Waiting footage and deployment.

#### R08 — Đối soát tài chính và gói source trước nộp

- **Người làm:** Khôi; **review:** Phong; **ưu tiên:** P1; **ước lượng:** 1 giờ; **mốc dự kiến:** 13/11/2026.
- **Phụ thuộc:** `R02`, `R04`, `R05`
- **Phạm vi file:** `docs/submission/release-verification.md`.
- **Thực hiện:** Khôi soát số tài chính/chi phí, source tag/migration/install so với bản nộp; Bảo giữ quyền ghép cuối. Phong soát phần thuật toán qua review.
- **Hoàn thành khi:** Không lệch version giữa demo/source/report; không đưa .env thật hoặc dependency cài sẵn vào gói source.
- **Đối chiếu:** Submission; **trạng thái:** Todo.

---

## Phần III — Hợp đồng API và dữ liệu

Trạng thái: **kế hoạch, chưa triển khai**. Chốt bởi 3 thành viên trước 23/10/2026.
Khôi giữ file này; Bảo gửi thay đổi phần catalog/UI, Phong gửi thay đổi phần phiên FE và học tập.
API dưới đây có phần giữ lại, có phần cần thêm; không mặc định repo hiện đã có.

### 1. Quy ước

- Base URL lấy từ `REACT_APP_API_URL`, hiện là `http://localhost:3001/api`.
- Bearer token cho endpoint có đăng nhập; server lấy userId từ token.
- Dùng đúng Book_ID/User_ID string cũ. Không đổi tên cột vật lý đồng loạt.
- Tiền là số nguyên VND trong DTO; MySQL DECIMAL string được đổi tại adapter BE/FE.
- Thời lượng sách là `estimatedMinutes`; thời gian người dùng `availableDays`,
  `dailyMinutes`; tổng khả dụng là tích của hai giá trị.
- Mã goal/skill/level/topic theo taxonomy PHONG-01/PHONG-04. MVP chỉ mở goal có dữ liệu/template.
- Một HTTP client trên FE do KHOI-02 quản lý. Service riêng không tự giữ token khác.
- Lỗi giữ `error` dạng chuỗi để tương thích UI cũ, bổ sung `code` và `details`.

```json
{
  "code": "OUT_OF_STOCK",
  "error": "Một sách trong lựa chọn vừa hết hàng.",
  "details": [{"bookId": "BOK001", "available": 0}]
}
```

400: input sai; 401: chưa xác thực; 403/404: sai quyền/không tìm thấy; 409: giá,
kho, idempotency hoặc trạng thái đã thay đổi; 422: lựa chọn sửa vi phạm ràng buộc.
Input tạo đề xuất hợp lệ nhưng không có lời giải trả 200 với `status: NONE`.

### 2. Catalog và phiên người dùng

Owner Bảo: endpoint sách và adapter; Khôi: endpoint auth/profile.

| Endpoint | Quyền | Payload/response và lưu ý |
|---|---|---|
| POST `/login`, POST `/register` | Public | Giữ tên field tương thích form đang có; login trả token/isAdmin/name như hiện tại |
| GET `/profile` | Logged-in | Giữ User_ID/Username/isAdmin và thông tin hồ sơ; Phong chuẩn hóa user.id từ User_ID |
| PUT `/profile`, `/profile/phones*` | Logged-in | Khôi chỉ cập nhật người dùng trong token |
| GET `/books` | Public | Giữ mảng legacy; thêm metadata; query `search,goal,skill,level,language,minPrice,maxPrice,sort` |
| GET `/books/:bookId` | Public | Giữ object legacy, thêm metadata; sách ẩn trả 404 công khai |
| POST/PUT `/books`, `/books/:bookId` | Admin | Bảo xử lý field bán sách; gọi stockService Khôi khi thay stock |
| DELETE `/books/:bookId` | Admin | Ưu tiên ẩn nếu đã được đơn tham chiếu, không xóa lịch sử |

Với chỉ vài chục sách, phân trang FE cho MVP. Nếu cần phân trang BE, Bảo đưa ra
contract mới có fixture và cập nhật mọi consumer trong cùng task; không tự đổi
mảng response thành object giữa lúc Khôi/Phong đang tích hợp.

`ProductService` của Bảo ánh xạ response cũ sang BookDTO:

```json
{
  "id": "BOK001",
  "title": "Tên sách minh họa",
  "priceVnd": 180000,
  "stock": 5,
  "coverUrl": "/books/example.webp",
  "authors": ["Tác giả"],
  "learning": {
    "levelMin": "A2",
    "levelMax": "B1",
    "goals": ["GENERAL"],
    "skills": ["GRAMMAR", "READING"],
    "topics": ["BASIC_TENSES"],
    "stage": "FOUNDATION",
    "role": "COURSEBOOK",
    "estimatedMinutes": 600,
    "language": "EN",
    "prerequisiteBookIds": []
  }
}
```

Sách thiếu metadata vẫn có thể bán nếu active, nhưng bị loại khỏi đề xuất hoặc
được gắn cờ thiếu dữ liệu cho admin. Không mặc định mọi sách cũ đều đủ điều kiện.

### 3. Metadata và hồ sơ học tập — owner Phong

| Endpoint mới | Quyền | Chức năng |
|---|---|---|
| GET `/learning/taxonomies` | Public | Goal/skill/level/language/role/stage đang được hỗ trợ |
| GET `/learning/profile` | Logged-in | Một profile của user, không nhận userId từ query |
| PUT `/learning/profile` | Logged-in | Lưu profile, validate input |
| GET `/admin/books/:bookId/learning-metadata` | Admin | Metadata cho form PHONG-07 |
| PUT `/admin/books/:bookId/learning-metadata` | Admin | Chỉ cập nhật metadata, không giá/tồn kho |

ProfileDTO:

```json
{
  "goal": "GENERAL",
  "level": "A2",
  "skills": ["GRAMMAR", "READING"],
  "language": "EN",
  "budgetVnd": 500000,
  "availableDays": 60,
  "dailyMinutes": 30,
  "completedBookIds": []
}
```

Budget là tiền sách, chưa gồm ship; UI khảo sát/kết quả/cart nói rõ. Các con số
trong ví dụ là fixture, không phải dữ liệu học thuật hoặc giá thị trường đã xác minh.
completedBookIds là người dùng tự khai đã học, không coi việc đã mua là đã học xong.

Helper BE PHONG-04 bàn giao cho Bảo:

```text
getMetadataForBooks(bookIds, { connection? }) -> Map<bookId, LearningMetadata>
```

Bảo không sửa implementation helper; Phong không sửa bookControler để thêm field.

### 4. Đề xuất và chỉnh combo — owner Phong

| Endpoint mới | Quyền | Chức năng |
|---|---|---|
| POST `/recommendations` | Logged-in | Nhận ProfileDTO, tạo session và combo gợi ý |
| GET `/bundles/:bundleId` | Owner | Đọc combo đã lưu và bản đầu |
| POST `/bundles/:bundleId/preview` | Owner | `{bookIds}`: tính lại trước khi lưu, không tin giá/score từ FE |
| PUT `/bundles/:bundleId` | Owner | `{bookIds}`: lưu lựa chọn nếu hard constraints hợp lệ |
| GET `/bundles/:bundleId/alternatives?replaceBookId=...` | Owner | Sách thay thế có thông tin đánh giá |
| POST `/bundles/:bundleId/reset` | Owner | Khôi phục lựa chọn ban đầu, kiểm lại giá/tồn kho hiện tại |

Response mẫu (rút gọn):

```json
{
  "sessionId": "uuid-session",
  "bundleId": "uuid-bundle",
  "rulesVersion": "1",
  "status": "COMPLETE",
  "items": [
    {"bookId": "BOK001", "quantity": 1, "priceVnd": 180000,
     "score": 86, "step": 1, "reasons": ["Phù hợp giai đoạn nền tảng"]}
  ],
  "summary": {
    "bookSubtotalVnd": 180000,
    "budgetVnd": 500000,
    "remainingBudgetVnd": 320000,
    "estimatedMinutes": 600,
    "coveragePercent": 100,
    "coveredSkills": ["GRAMMAR", "READING"],
    "missingSkills": [],
    "prerequisitesValid": true
  },
  "warnings": [],
  "violations": []
}
```

Status:

- `COMPLETE`: đạt toàn bộ ràng buộc bắt buộc và kỹ năng yêu cầu trên metadata.
- `PARTIAL`: vẫn không vượt budget/stock/prerequisite/thời lượng, nhưng thiếu một
  phần coverage/lộ trình; mô tả thiếu hụt và yêu cầu người dùng xác nhận lựa chọn.
- `NONE`: không có tập sách có ý nghĩa đáp ứng điều kiện bắt buộc; `bundleId` có
  thể null và items rỗng, có lý do/hướng điều chỉnh.

Coverage là mức bao phủ tag kỹ năng, không phải xác suất đạt IELTS hay tăng trình
độ. Hard constraints không được tự nới. Chu trình, thiếu sách tiên quyết hoặc
vượt budget là vi phạm, không phải một combo PARTIAL hợp lệ để mua theo đề xuất.
Preview có thể trả `status: INVALID` với violations; PUT không lưu INVALID.

Kiểm tra thời gian dùng ước tính từ metadata; nếu không khả thi, trả lý do và
phương án giảm khối lượng. Phong chốt đơn vị/cách tính trong PHONG-01, không chỉ thu form
rồi bỏ qua thời gian. Reset có thể báo thay đổi giá/kho, không khẳng định snapshot
cũ vẫn mua được.

Helper BE PHONG-14 cho KHOI-09:

```text
loadBundleForUser(userId, bundleId, { connection? })
  -> { bundleId, sessionId, profile, bookIds, selectionVersion }
evaluateBundle(profile, bookIds, currentBooks) -> validation/summary
```

Helper trả lựa chọn đã lưu; Khôi vẫn kiểm tra giá/kho hiện tại trong transaction.
Không có vòng phụ thuộc: pricingService KHOI-07 không import cart/checkout/bundle;
Phong có thể import pricingService, Khôi cartBundleService mới import bundleService Phong.

### 5. Giỏ hàng và cầu nối combo — owner Khôi

| Endpoint | Payload | Kết quả |
|---|---|---|
| GET `/cart` | — | CartDTO có items, subtotalVnd và nguồn bundle khi có |
| POST `/cart` | `{bookId,quantity}` | Thêm sách lẻ, server đọc giá/kho |
| PATCH `/cart/:itemId` mới | `{quantity}` | Quantity tuyệt đối, số nguyên dương |
| DELETE `/cart/:itemId` | — | Xóa item thuộc user |
| POST `/cart/bundles` mới | `{bundleId,requestId}` | Thêm tất cả sách một lần/transaction |

CartService của Khôi là interface FE duy nhất:

```text
getCart()
addBook({bookId, quantity})
setQuantity({itemId, quantity})
removeItem(itemId)
addBundle({bundleId, requestId})
```

Bảo gọi addBook ở chi tiết, Phong gọi addBundle ở kết quả. Sau thành công trả CartDTO;
client phát sự kiện `cartUpdated` hiện có để Header Bảo cập nhật, trước khi thay
cơ chế này phải sửa contract chung.

Mỗi combo ban đầu gồm quantity 1 cho mỗi bookId; khi gộp vào giỏ có sẵn, Khôi kiểm
tổng quantity/tồn kho. requestId giữ nguyên khi retry một lần thao tác để tránh
nhân đôi. Giỏ có thêm sách lẻ có thể vượt budget ban đầu của combo; UI phân biệt
tiền combo và tiền cả giỏ, không cam kết cả giỏ luôn trong budget khảo sát.

BundleId/selectionVersion phải gắn với đúng user, không nhận danh sách sách tùy ý
rồi gắn nhãn combo đã kiểm tra. Khi giá thay đổi làm vi phạm budget, trả
PRICE_CHANGED/BUDGET_EXCEEDED để Phong cho xem lại trước khi thêm.

### 6. Quote, đặt hàng và thanh toán — owner Khôi

| Endpoint mới/điều chỉnh | Chức năng |
|---|---|
| GET `/shipping/options` | Tối thiểu STANDARD/EXPRESS với feeVnd, ETA và nhãn demo |
| POST `/checkout/quote` | Từ giỏ server + shippingOptionId/couponCode → quoteId/tổng tiền/hạn dùng |
| POST `/checkout` | Tạo đơn nguyên tử từ quote và requestId; thay chuỗi tạo order/shipping/payment rời của FE |
| POST `/orders/:orderId/payment-simulations` | Demo outcome success/failure/cancel, server kiểm role và amount |
| GET `/orders`, GET `/order/:orderId` | Giữ đường dẫn cũ cho buyer, response có tiền snapshot và các trạng thái |
| POST `/orders/:orderId/cancel` | Buyer hủy khi policy cho phép; hoàn kho đúng một lần |
| PUT `/orders/:orderId` | Admin chuyển trạng thái theo policy, giữ quyền hiện có được kiểm lại |

Các mutation cũ `/order`, `/payment`, `/shipping`, PUT `/order/:id` phải được Khôi
sửa tương đương hoặc ngừng sử dụng an toàn; không để chúng bỏ qua quote/quyền.
Public route mới `/shipping/options` đăng ký trước route động `/shipping/:orderId`.

QuoteDTO:

```json
{
  "quoteId": "uuid-quote",
  "currency": "VND",
  "subtotalVnd": 420000,
  "discountVnd": 20000,
  "shippingFeeVnd": 30000,
  "totalVnd": 430000,
  "expiresAt": "ISO-8601"
}
```

CheckoutRequest:

```json
{
  "quoteId": "uuid-quote",
  "requestId": "uuid-request",
  "address": {"recipient": "Người nhận", "phone": "Số điện thoại", "street": "Địa chỉ", "city": "Thành phố"},
  "shippingOptionId": "STANDARD",
  "paymentMethod": "COD"
}
```

Không nhận amount/payStatus tự do từ FE. Payment method MVP gồm COD/SIMULATED;
outcome chỉ dành cho endpoint demo, không giả lập thành callback thanh toán thật.
Nếu giá/kho khác quote, server trả 409 và thông tin quote mới để user xác nhận.
Khôi không tạo đơn với số tiền khác mà FE chưa được thông báo.

Order trạng thái đề xuất:

```text
pending -> confirmed -> processing -> shipping -> delivered
pending/confirmed -> canceled (buyer theo policy)
processing -> canceled chỉ admin nếu chưa shipping, theo policy đã chốt
```

Order/payment/shipping có trạng thái riêng. KHOI-06 ghi rõ enum thật và migration từ
giá trị cũ. Payment fail không tự xóa đơn hay cộng kho; hủy đơn qua transition có
kiểm soát. Stock trừ một lần qua trigger hoặc service, không cả hai.

`stockService.adjustStock(bookId, delta, { connection, reason })` do Khôi cung cấp
cho admin Bảo. UI điều chỉnh tồn theo chênh lệch/phiên bản được kiểm soát để không
ghi đè lượng đã bị đơn hàng khác giữ/trừ.

### 7. Dữ liệu đo lường và nguồn recommendation

- KHOI-06 chừa `source_bundle_id` nullable trên Cart_Item/Order_Detail; KHOI-09 ghi nguồn,
  KHOI-12 sao chép nguồn từ giỏ server sang snapshot chi tiết đơn.
- Migration 030 tạo bundle/session; migration 040 thêm event và FK phù hợp sau khi bảng đã tồn tại.
  Không tạo FK tới bảng học tập trong migration 020 trước khi migration 030 chạy.
- PHONG-19 ghi survey_completed/recommendation_generated/bundle_accepted, không tin
  event purchase từ trình duyệt làm bằng chứng có đơn đã trả tiền.
- Phong tính đơn có nguồn bundle bằng join Order_Detail → bundle → session; Khôi chốt
  định nghĩa đơn hợp lệ/đã thanh toán. Không cần sửa định nghĩa KPI mỗi người một kiểu.
- Nếu một sách được thêm từ nhiều nguồn, chốt quy tắc nguồn cuối được gắn khi thêm
  và ghi giới hạn last-touch trong báo cáo; không gọi số này là hiệu quả nhân quả.
- Acceptance rate: số session có ít nhất một bundle được thêm giỏ thành công /
  session có kết quả đề xuất. Không đếm refresh/retry nhiều lần.
- AOV và conversion dùng đơn/user/session trong khoảng đo công bố; dữ liệu demo
  không được mô tả thành kết quả kinh doanh thực tế.

### 8. Các điểm chốt trước khi mỗi người code

1. KHOI-02/KHOI-01/PHONG-01 thống nhất enum, adapter legacy, lỗi, mock và cách gọi helpers.
2. BAO-04/KHOI-06/PHONG-03 thống nhất FK/ID và thứ tự migration; Book/User giữ nguyên ID cũ.
3. KHOI-07/PHONG-11 thống nhất budget, tiền VND, giảm giá; Phong không tự tạo hàm giá khác.
4. KHOI-09/PHONG-14/PHONG-18 thống nhất ownership bundle, selectionVersion, idempotency và lỗi.
5. KHOI-11/KHOI-12/KHOI-15 thống nhất quote/tính giá lại; API cũ không được bypass.
6. KHOI-06/KHOI-12/PHONG-19 thống nhất source_bundle_id/KPI trước khi dữ liệu order được tạo.
7. BAO-12/KHOI-18 đăng ký bảng route FE và router BE khi nhận export từ Phong;
   Phong giữ App.js/index.js và state phiên FE, không sửa entrypoint BE của Khôi.

Thay đổi sau khi chốt cần PR contract có ví dụ request/response và liệt kê các
task/consumer cần cập nhật. Không đổi tên field rồi chờ người khác tự phát hiện.

---
