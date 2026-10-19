# Phân công 3 người — StudyShelf English

Môn Electronic Commerce (CO3027), học kỳ 261. Lập ngày 20/10/2026.
Hạn trong PDF: **23:59 ngày 14/11/2026**. Mục tiêu nhóm hoàn thiện trước 13/11.

## 1. Cách dùng bản phân công

Thành viên: **Bảo, Khôi, Phong**. Mỗi task ghi rõ người thực hiện và người review.
Đọc [sổ tay nhóm](TEAM-HANDBOOK.md) nếu muốn xem toàn bộ nội dung trong một file.
Kế hoạch dựa trên toàn bộ `idead.md` (19 mục), đề PDF (4 trang), code hiện có và
trạng thái chạy thử: React/Express/MySQL Docker, Book có 34 dòng.

- [Breakdown 65 task](WORK-BREAKDOWN.md): công việc, file, phụ thuộc, nghiệm thu,
  số giờ, người làm và người review cho từng task.
- [CSV để tạo board](TASKS.csv): một dòng/task, nhập bằng UTF-8 trong Excel hoặc
  công cụ quản lý có hỗ trợ CSV. Chưa tạo issue hay giao việc lên GitHub.
- [Hợp đồng API và dữ liệu](API-CONTRACT.md): bản đề xuất để Bảo/Khôi/Phong chốt trước code.

Các file/API/tables mới trong kế hoạch **chưa được triển khai**. Giữ công nghệ đang
chạy, tận dụng module cũ. Không đổi framework hoặc tên thư mục giữa đợt làm bài.

## 2. Ba người chịu trách nhiệm gì?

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

## 3. Phạm vi nên chốt cho phiên bản nộp

### Phần phải có theo đề và MVP của idea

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

### Phần có thể mở rộng sau khi các task chính qua nghiệm thu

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

## 4. Ranh giới file — nguyên tắc tránh trùng việc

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

## 5. Các điểm giao nhau đã tách rõ

### 5.1. Sách cơ bản và metadata

Bảo sửa tên/ảnh/tác giả/danh mục/mô tả/giá/trạng thái bán. Phong sửa goal/level/skill/
topic/stage/role/duration/prerequisite trong component và endpoint riêng.
Bảo hiển thị metadata bằng helper PHONG-04. Tồn kho được cập nhật qua hàm có kiểm soát
của KHOI-06; quản trị Bảo không ghi đè stock bằng giá trị cũ trong form sửa mô tả.

### 5.2. Hồ sơ cá nhân và hồ sơ học tập

Bảo sở hữu trang thông tin cá nhân, Khôi sở hữu API User. Phong sở hữu một profile học tập
liên kết User_ID, không sửa role/tên/địa chỉ/mật khẩu. Bảo chỉ đặt link tới trang Phong.

### 5.3. Combo và giỏ hàng

Phong quyết định bộ sách và tính hợp lệ; Khôi quyết định thay đổi giỏ/giá/stock/đơn.
PHONG-18 gọi CartService của KHOI-09 với bundleId/requestId, không tự thêm từng cuốn bằng
nhiều request riêng. Khôi đọc bundle thuộc user rồi thêm nguyên tử. BAO-08 cũng gọi
cùng CartService khi thêm sách lẻ.

### 5.4. Giá combo và giá checkout

KHOI-07 là một nguồn tính giá từ dữ liệu server. Phong sử dụng giá đó để kiểm tra budget.
MVP đặt giảm giá combo tự động bằng 0; coupon áp ở checkout, không cộng chồng ưu
đãi chưa định nghĩa. Đây là lựa chọn triển khai ban đầu, cần ghi đúng trong báo cáo
định giá; bundling vẫn có giá trị tư vấn/chọn bộ sách dù chưa giảm giá.
Budget trong khảo sát là **tiền sách**; FE ghi rõ chưa gồm phí giao hàng.
Nếu nhóm muốn budget là tổng thanh toán, phải đổi contract/rule/UI/test cùng lúc.

### 5.5. Tiên quyết và trình độ

Phong không lọc bỏ ngay mọi sách có prerequisite chưa được người dùng học, vì combo
có thể chứa sách nền ở bước trước. Chi phí và thời lượng phần nền phải được tính
khi chọn combo. Chu trình hoặc thiếu prerequisite không được gắn nhãn COMPLETE.

### 5.6. Auth và route guard

Phong xử lý state phiên/route guard, Bảo giữ bảng route; Khôi kiểm quyền ở backend.
Phong dùng middleware Khôi. Quyền admin
không được quyết định chỉ bởi localStorage hoặc việc có nút trên giao diện.
Quên mật khẩu cũ được ẩn/tắt trong MVP; không mở lại khi chưa có xác minh email.

## 6. Task thực hiện trước để mở đường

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

## 7. Lịch tích hợp theo mốc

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

## 8. Bao phủ từng phần của đề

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

## 9. Quy trình Git và review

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

## 10. Definition of Done chung

- Chỉ thay file thuộc phạm vi hoặc đã được owner file chung đồng ý phối hợp.
- Có hành vi thành công, rỗng/lỗi, validation và quyền phù hợp.
- API thay đổi đã cập nhật contract/fixture; tiền VND và đơn vị thời gian thống nhất.
- Migration không xóa dữ liệu và áp dụng đúng thứ tự; seed có nguồn/nhãn giả định.
- Test tương xứng rủi ro, không test chỉ để lặp lại triển khai. Module mới phải có
  kết quả kiểm tra cụ thể; không dùng câu “chạy được” thay bằng chứng.
- PR được peer review, merge main, kiểm tra luồng tích hợp liên quan và cập nhật board.
- Khi một task trên 4 giờ hoặc đang đụng cùng file hai người, chia lại trước khi code.

## 11. Kịch bản nghiệm thu xuyên ba người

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
