# CHƯƠNG 4: HIỆN THỰC HỆ THỐNG VÀ KIẾN TRÚC TRIỂN KHAI (PART 4)

> **Mã công việc:** R04  
> **Người thực hiện:** Khôi (Backend & Systems Architect) & Bảo (Frontend Lead)  
> **Người rà soát:** Phong (AI & QA Lead)  
> **Học phần:** Thương mại điện tử (CO3027) — Học kỳ 261  
> **Mô hình kiến trúc:** 3-Tier Architecture (Client – Server – Database)  

---

## 4.1. MÔ TẢ HỆ THỐNG VÀ KIẾN TRÚC TRIỂN KHAI (SYSTEM DEPLOY)

Hệ thống **StudyShelf English** được thiết kế và hiện thực hóa dưới dạng một ứng dụng web thương mại điện tử hoàn chỉnh (Full-stack E-commerce Web Application), tuân thủ nghiêm ngặt các tiêu chuẩn kỹ thuật hiện đại và pháp luật thương mại điện tử Việt Nam (Nghị định 52/2013/NĐ-CP và Nghị định 85/2021/NĐ-CP).

```mermaid
flowchart TD
    subgraph ClientTier ["1. Tầng Giao diện (Client Tier)"]
        A["Single Page Application (React 18)"]
        A1["Redux Toolkit (State Management)"]
        A2["Axios HTTP Client (JWT Interceptors)"]
        A3["Ant Design & Modern Responsive CSS"]
    end

    subgraph ServerTier ["2. Tầng Máy chủ Ứng dụng (Application Server Tier)"]
        B["Node.js / Express.js REST API"]
        B1["Authentication & RBAC Middleware"]
        B2["Quote & Pricing Engine (Server-authoritative)"]
        B3["Atomic Checkout Service (MySQL Transactions)"]
        B4["Recommender Service (Kahn Topological Sort)"]
    end

    subgraph DataTier ["3. Tầng Cơ sở dữ liệu (Database Tier)"]
        C["MySQL 8.0 (InnoDB Engine)"]
        C1["Schema Migrations (000 to 042)"]
        C2["Pessimistic Row Locking (FOR UPDATE)"]
        C3["Foreign Key Constraints & Triggers"]
    end

    ClientTier <-->|HTTPS / RESTful JSON| ServerTier
    ServerTier <-->|Connection Pool / TCP:3307| DataTier
```

---

### 4.1.1. Các chức năng thương mại điện tử cốt lõi đã hiện thực

Hệ thống tích hợp đầy đủ 6 phân hệ cốt lõi của một sàn thương mại điện tử B2C:

1. **Quản lý sản phẩm & Tủ sách (Product Management):**
   - Catalog seed có 32 edition tiếng Anh Cambridge, đối chiếu nguồn tại `docs/data/sources.md`; được bổ sung cùng các sách kế thừa.
   - Bộ lọc tìm kiếm thông minh đa tiêu chí: theo mục tiêu (IELTS, TOEIC, General English), trình độ CEFR (A1 đến C1), kỹ năng (Listening, Reading, Writing, Speaking, Grammar, Vocabulary) và khoảng giá.
   - Giao diện Admin chuyên dụng ([AdminProduct.jsx](file:///d:/StudyShelf-English/my-app/src/hooks/components/AdminProduct/AdminProduct.jsx)): Thêm, sửa, cập nhật tồn kho, giá bán và cơ chế xóa mềm (Soft Delete/Hide) giúp bảo đảm toàn vẹn lịch sử đơn hàng cũ.
2. **Giỏ hàng thông minh (Shopping Cart):**
   - Lưu trữ đồng bộ với CSDL MySQL theo từng tài khoản người dùng (`Cart` & `Cart_Item`).
   - Hỗ trợ thêm sách đơn lẻ và **Thêm trọn bộ combo học tập với 1 click** (có gắn cờ `source_bundle_id`).
   - Tự động kiểm tra số lượng tồn kho thời gian thực; ngăn chặn việc thêm số lượng vượt quá khả năng đáp ứng của kho.
3. **Quy trình Báo giá và Đặt hàng nguyên tử (Atomic Checkout):**
   - **Báo giá độc lập phía server (Server-authoritative Quote):** Khi vào trang thanh toán, máy chủ tự tính toán lại toàn bộ đơn giá, chiết khấu coupon và phí vận chuyển qua API `/api/checkout/quote`, không bao giờ tin cậy số tiền do client gửi lên.
   - **Bảo vệ chống đặt trùng lặp (Idempotency Key):** Mỗi phiên checkout được gắn một mã UUID định danh duy nhất. Khi xảy ra lỗi mạng hoặc người dùng bấm đúp chuột liên tục, hệ thống chỉ tạo đúng 1 đơn hàng duy nhất, loại bỏ hoàn toàn rủi ro nhân đôi đơn.
   - **Khóa dòng dữ liệu (Pessimistic Locking):** Áp dụng lệnh `SELECT ... FOR UPDATE` trong transaction MySQL để khóa bản ghi tồn kho, giải quyết dứt điểm bài toán tranh chấp (Race Condition) khi nhiều người dùng cùng đặt mua những cuốn sách cuối cùng.
4. **Phương thức thanh toán linh hoạt (Payment Methods):**
   - **COD (Cash on Delivery):** Thanh toán tiền mặt khi nhận hàng, phù hợp với thói quen của hơn 70% sinh viên Việt Nam.
   - **Thanh toán mô phỏng (Simulated Online Payment):** Cung cấp môi trường kiểm thử thanh toán trực tuyến tin cậy với 3 kịch bản: *Thành công*, *Thất bại* và *Hủy giao dịch*, kèm cơ chế thử lại (Retry) mà không làm hỏng trạng thái đơn hàng.
5. **Quản lý trạng thái đơn hàng & Hoàn trả tồn kho (Order Management):**
   - State Machine chuyển đổi trạng thái đơn chặt chẽ: `pending` $\to$ `confirmed` $\to$ `processing` $\to$ `completed` hoặc `cancelled`.
   - **Cơ chế hoàn tồn kho chính xác một lần (Exactly-once Inventory Restoration):** Khi người mua hoặc admin hủy đơn hàng, hệ thống tự động cộng hoàn lại số lượng tồn kho của từng đầu sách vào kho dữ liệu thông qua migration [036_order_inventory_restoration.sql](file:///d:/StudyShelf-English/Back-end/database/migrations/036_order_inventory_restoration.sql).
6. **Lựa chọn giao hàng & Truy vết vận chuyển (Delivery Options):**
   - Hỗ trợ 2 hình thức vận chuyển minh bạch: *Tiêu chuẩn (25.000 VNĐ, 2-3 ngày)* và *Hỏa tốc (40.000 VNĐ, trong ngày)*.
   - Sinh mã vận đơn tự động (`Tracking_num`) và cho phép cập nhật trạng thái giao vận trong trang quản trị [AdminShipping.jsx](file:///d:/StudyShelf-English/my-app/src/hooks/components/AdminShipping/AdminShipping.jsx).

---

### 4.1.2. Công nghệ sử dụng và Điểm khác biệt giữa Framework vs Mã tự phát triển

| Tầng công nghệ | Công nghệ / Nền tảng | Chức năng Framework cung cấp sẵn | **Tính năng tự phát triển bởi Nhóm (Custom Code)** |
| :--- | :--- | :--- | :--- |
| **Frontend** | **React 18, Redux Toolkit** | Component lifecycle, Virtual DOM, Global state slice, React Router v6 | • Luồng khảo sát nhu cầu học tập và sinh combo động.<br>• Component đổi sách tương đương ([AlternativeModal.jsx](file:///d:/StudyShelf-English/my-app/src/components/recommendation/AlternativeModal.jsx)).<br>• Đồng bộ hóa giỏ hàng có cờ combo (`source_bundle_id`).<br>• Bộ hook quản trị Admin tách biệt 6 phân hệ. |
| **Backend** | **Node.js, Express.js** | HTTP routing, JSON body parsing, CORS middleware | • **Giải thuật đồ thị Kahn** sắp xếp thứ tự tiên quyết sách.<br>• **Thuật toán Heuristic 1-opt** tối ưu hóa tổ hợp sách theo ngân sách.<br>• Cơ chế Quote kiểm tra giá độc lập trên Server.<br>• Hệ thống State Machine quản lý vòng đời đơn hàng.<br>• Khóa chống đặt trùng lặp Idempotency Key. |
| **Database** | **MySQL 8.0 (InnoDB)** | Lưu trữ quan hệ, ACID transactions, Foreign Keys, B-Tree Indexing | • Bộ 9 file migrations tự động ghi vết lịch sử.<br>• Thủ tục khóa dòng trừ tồn kho an toàn (`SELECT FOR UPDATE`).<br>• Migration tự động hoàn trả tồn kho khi hủy đơn.<br>• Bảng lưu vết sự kiện hành vi `Recommendation_Event`. |

---

### 4.1.3. Các biện pháp An toàn thông tin và Bảo mật (Security Considerations)

Hệ thống được thiết kế theo nguyên tắc **Bảo mật theo chiều sâu (Defense in Depth)**:

1. **Xác thực và Phân quyền (Authentication & RBAC):**
   - Mật khẩu người dùng được băm một chiều bằng giải thuật an toàn **Bcrypt** với salt round tiêu chuẩn.
   - Quản lý phiên làm việc bằng **JSON Web Token (JWT)** có thời hạn ngắn, phân biệt rõ ràng giữa quyền người mua (`Buyer`) và quyền quản trị viên (`Admin`). Các endpoint quản trị đều được bảo vệ bởi middleware `authMiddleware.js` kiểm tra token từ tầng backend.
2. **Chống tấn công SQL Injection:**
   - $100\%$ các câu lệnh truy vấn cơ sở dữ liệu đều sử dụng **Parameterized Queries (Prepared Statements)** qua thư viện `mysql2/promise`. Tuyệt đối không sử dụng phép nối chuỗi thô để ghép câu lệnh SQL.
3. **Chống giả mạo dữ liệu giá và số lượng:**
   - Toàn bộ giá trị đơn hàng, phí vận chuyển và số tiền thanh toán đều do server tính toán lại dựa trên bảng giá niêm yết trong CSDL. Client chỉ gửi mã sản phẩm và số lượng.
4. **Bảo vệ toàn vẹn giao dịch và chống Race Condition:**
   - Bọc toàn bộ quy trình trừ kho, tạo đơn, tạo vận đơn, tạo thanh toán và xóa giỏ hàng trong **một Transaction MySQL duy nhất**. Nếu có bất kỳ bước nào gặp lỗi, toàn bộ thao tác sẽ được `ROLLBACK` ngay lập tức để giữ dữ liệu toàn vẹn.

---

### 4.1.4. Kế hoạch lưu trữ và triển khai đám mây (Hosting & Deployment Plan)

Để phục vụ môi trường sản phẩm thực tế, nhóm đã thiết lập cấu hình container hóa và phương án triển khai đám mây có dự toán chi phí rõ ràng:

```mermaid
flowchart LR
    User["Người dùng trình duyệt"] -->|DNS & DDoS Protection| CF["Cloudflare Edge CDN"]
    CF -->|Static Assets & SPA| Vercel["Vercel Hosting (Frontend React)"]
    CF -->|API Requests /api/*| Render["Render Web Service (Node.js API)"]
    Render -->|Private VPC Network| DB["Aiven / PlanetScale (Managed MySQL 8.0)"]
```

- **Frontend:** Lưu trữ trên nền tảng **Vercel** (miễn phí cho môi trường demo / gói Pro 20 USD/tháng cho môi trường thương mại) với mạng lưới toàn cầu Edge CDN, tự động tối ưu hóa nén gzip/brotli.
- **Backend API:** Triển khai trên **Render** (hoặc Fly.io) dưới dạng Docker container với cơ chế tự động mở rộng (Auto-scaling) và giám sát sức khỏe qua endpoint `/health/live` và `/health/ready`.
- **Cơ sở dữ liệu:** Cơ sở dữ liệu đám mây **Aiven for MySQL** (hoặc PlanetScale) có sao lưu tự động hàng ngày (Automated Daily Backups) và SLA đạt 99.95%.
- **Tổng chi phí lưu trữ dự kiến:** Khoảng **1.250.000 VNĐ/tháng**, hoàn toàn nằm trong định phí đã tính toán tại Chương 2.

---

## 4.2. MÃ NGUỒN VÀ HƯỚNG DẪN CÀI ĐẶT HỆ THỐNG (DEMO SOURCE CODE)

### 4.2.1. Cấu trúc thư mục mã nguồn

Mã nguồn được cấu trúc module hóa, phân tách rành mạch theo trách nhiệm:

```
StudyShelf-English/
├── Back-end/                      # Ứng dụng Máy chủ Node.js / Express
│   ├── database/migrations/       # Các file migration CSDL theo thứ tự (000 đến 042)
│   ├── seeds/                     # Dữ liệu hạt giống (32 sách tiếng Anh, lộ trình mẫu)
│   ├── src/
│   │   ├── config/                # Kết nối CSDL MySQL và biến môi trường
│   │   ├── controllers/           # Tầng điều khiển HTTP (Cart, Order, Checkout, Book...)
│   │   ├── middleWare/            # Kiểm tra JWT, phân quyền Admin và xử lý lỗi
│   │   ├── models/                # Ánh xạ CSDL và tương tác bảng
│   │   ├── routes/                # Khai báo RESTful API endpoints
│   │   └── services/              # Tầng nghiệp vụ cốt lõi (Checkout, Pricing, Recommender)
│   ├── tests/                     # 126 bài kiểm thử tự động (Unit, Concurrency, Regression)
│   └── Dockerfile                 # Đóng gói container Backend
├── my-app/                        # Ứng dụng Giao diện React.js
│   ├── src/
│   │   ├── components/            # UI components dùng chung (Storefront, Recommendation)
│   │   ├── hooks/components/      # Các component Quản trị (AdminOrder, AdminProduct...)
│   │   ├── pages/                 # 5 màn hình chính và các trang nghiệp vụ
│   │   ├── redux/                 # Redux Toolkit lưu trữ trạng thái người dùng
│   │   └── Services/              # HTTP client giao tiếp API (Cart, Checkout, Book...)
│   └── Dockerfile                 # Đóng gói container Frontend
├── docs/                          # Toàn bộ tài liệu báo cáo, kịch bản video, hợp đồng API
├── compose.yaml                   # Cấu hình khởi chạy đồng thời Frontend + Backend + MySQL
└── README.md                      # Hướng dẫn chi tiết cho người sử dụng
```

---

### 4.2.2. Hướng dẫn cài đặt sạch trên máy tính mới (Clean Installation Guide)

Giảng viên và người đánh giá thực hiện các bước cấu hình, khởi tạo dữ liệu và chạy ứng dụng dưới đây. Hướng dẫn chuẩn: [deployment/install.md](../deployment/install.md).

#### Cách 1: Khởi chạy nhanh bằng Docker Compose (Khuyên dùng)
Yêu cầu: Máy tính đã cài đặt **Docker Desktop**.

```bash
# 1. Clone mã nguồn từ GitHub
git clone https://github.com/giabao182/StudyShelf-English.git
cd StudyShelf-English

# 2. Cấu hình biến môi trường và tạo khóa bí mật JWT hợp lệ (bắt buộc trước khi dựng container)
cp Back-end/.env.docker.example Back-end/.env
# Hoặc trên Windows PowerShell: Copy-Item Back-end/.env.docker.example Back-end/.env
# Sinh và gán JWT_SECRET ngẫu nhiên hợp lệ (Backend sẽ từ chối chạy nếu giữ nguyên placeholder):
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Điền chuỗi vừa sinh vào trường JWT_SECRET trong file Back-end/.env

# 3. Khởi chạy toàn bộ hệ thống (bắt buộc dùng cờ --profile app để khởi động đồng thời database, backend và frontend)
docker compose --profile app up --build -d --wait

# 4. Truy cập ứng dụng tại:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:3001/health/live
```

> **Quy trình Khởi tạo Cơ sở Dữ liệu & Taxonomy chuẩn:**
> - Volume MySQL mới nạp **34 sách kế thừa** từ `Back-end/BookHubVN.sql`.
> - Service `migrate` áp migration **000–042**, gồm taxonomy, challenge đặt mật khẩu và fingerprint checkout.
> - Service `seed` chạy **seed bổ sung 32 edition tiếng Anh** cùng metadata và hai lộ trình mẫu, rồi backend/frontend mới khởi động. ISBN và template đã có được giữ nguyên; tổng số sách phụ thuộc dữ liệu cũ, không mặc định là 96.
> - Seed catalog nằm riêng với migration. `populate_rich_data.js` là công cụ fixture ghi đè DB disposable, không thuộc cài đặt hoặc triển khai.

#### Cách 2: Chạy FE/BE bằng npm, chỉ MySQL chạy Docker
Yêu cầu: **Node.js 24 LTS**, npm và Docker Desktop. Các lệnh dưới chạy từ thư mục gốc repository, sau khi tạo `.env` và JWT secret như trên.

```bash
docker compose up -d --wait mysql
npm --prefix Back-end ci
npm --prefix Back-end run migrate
node Back-end/scripts/seed-catalog.cjs --confirm-add-catalog

# Terminal backend, từ thư mục gốc
npm --prefix Back-end start

# Terminal frontend khác, cũng từ thư mục gốc
npm --prefix my-app ci
npm --prefix my-app start
```

#### Tài khoản mẫu để kiểm thử nghiệp vụ:
- **Tài khoản Khách hàng (Buyer):** `username: hanh_h` / `password: Demo@123456`
- **Tài khoản Quản trị viên (SuperAdmin):** `username: alice_n` / `password: Demo@123456`

