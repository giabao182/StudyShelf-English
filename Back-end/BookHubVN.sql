DROP DATABASE IF EXISTS BookHubVN;
CREATE DATABASE BookHubVN;
USE BookHubVN;
-- =====================================================================
-- Sequence table for prefix ID auto generation
-- =====================================================================
SET FOREIGN_KEY_CHECKS = 0;
CREATE TABLE ID_Sequence (
    Table_Name VARCHAR(50) PRIMARY KEY,
    Next_Val INT NOT NULL
);

INSERT INTO ID_Sequence VALUES
('User', 1), ('Role', 1), ('Buyer', 1), ('Administrator', 1),
('Book', 1), ('Author', 1), ('Category', 1), ('Publisher', 1),
('Collection', 1), ('Cart', 1), ('Cart_Item', 1), ('Wishlist', 1),
('Order', 1), ('Order_Detail', 1), ('Payment', 1), ('Shipping', 1),
('Coupon', 1), ('Review', 1), ('Search_History', 1), ('Browsing_History', 1);

-- Function to format prefix IDs
DELIMITER //
CREATE FUNCTION format_prefix(prefix VARCHAR(5), num INT)
RETURNS VARCHAR(10)
DETERMINISTIC
BEGIN
    RETURN CONCAT(prefix, LPAD(num, 3, '0'));
END //
DELIMITER ;


-- =====================================================================
-- 1. User
-- =====================================================================
CREATE TABLE User (
    User_ID VARCHAR(10) PRIMARY KEY,
    Username VARCHAR(50) UNIQUE NOT NULL,
    First_name VARCHAR(50) NOT NULL,
    Last_name VARCHAR(50) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Encrypted_password VARCHAR(255) NOT NULL,
    Street VARCHAR(100),
    City VARCHAR(50),
    Country VARCHAR(50)
);

DELIMITER //
CREATE TRIGGER trg_User_ID
BEFORE INSERT ON User
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'User' FOR UPDATE;
    SET NEW.User_ID = format_prefix('USR', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'User';
END //
DELIMITER ;

INSERT INTO User (Username, First_name, Last_name, Email, Encrypted_password, Street, City, Country)
VALUES
('alice_n', 'Alice', 'Nguyen', 'alice@mail.com', '1', '12 Maple St', 'Hanoi', 'Vietnam'),
('bao_t', 'Bao', 'Tran', 'bao@mail.com  ', '1', '45 Ocean Rd', 'HCMC', 'Vietnam'),
('chloe_p', 'Chloe', 'Pham', 'chloe@mail.com', '1', '88 Sunrise Ave', 'Da Nang', 'Vietnam'),
('david_l', 'David', 'Le', 'david@mail.com', '1', '22 King St', 'Hanoi', 'Vietnam'),
('emily_v', 'Emily', 'Vo', 'emily@mail.com', '1', '101 River Rd', 'HCMC', 'Vietnam'),
('hanh_h', 'Hanh', 'Ho', 'hanh@mail.com', '1', '77 Lotus Rd', 'Hue', 'Vietnam'),
('phong_v', 'Phong', 'Vu', 'phong@mail.com', '1', '19 Pine St', 'Hanoi', 'Vietnam'),
('linh_d', 'Linh', 'Do', 'linh@mail.com', '1', '55 Orchid St', 'HCMC', 'Vietnam'),
('khoa_b', 'Khoa', 'Bui', 'khoa@mail.com', '1', '88 Peach St', 'Hanoi', 'Vietnam'),
('my_p', 'My', 'Pham', 'my@mail.com', '1', '39 Forest Ave', 'HCMC', 'Vietnam'),
('tuan_h', 'Tuan', 'Hoang', 'tuan@mail.com', '1', '12 Riverbank', 'Da Nang', 'Vietnam'),
('trang_l', 'Trang', 'Le', 'trang@mail.com', '1', '77 Valley Rd', 'Hue', 'Vietnam'),
('hieu_n', 'Hieu', 'Ngo', 'hieu@mail.com', '1', '55 Hilltop Rd', 'Hanoi', 'Vietnam'),
('mai_v', 'Mai', 'Vu', 'mai@mail.com', '1', '24 Blossom Ln', 'HCMC', 'Vietnam'),
('quang_p', 'Quang', 'Pham', 'quang@mail.com', '1', '99 Lake Rd', 'Hanoi', 'Vietnam'),
('thao_n', 'Thao', 'Nguyen', 'thao@mail.com', '1', '12 Jasmine St', 'Da Nang', 'Vietnam'),
('an_l', 'An', 'Le', 'an@mail.com', '1', '3 Sunset Blvd', 'Hanoi', 'Vietnam'),
('binh_n', 'Binh', 'Nguyen', 'binh@mail.com', '1', '7 Oceanview', 'HCMC', 'Vietnam'),
('cuong_t', 'Cuong', 'Tran', 'cuong@mail.com', '1', '21 Hill Rd', 'Da Nang', 'Vietnam'),
('diep_p', 'Diep', 'Pham', 'diep@mail.com', '1', '5 Green St', 'Hue', 'Vietnam'),
('eason_h', 'Eason', 'Ho', 'eason@mail.com', '1', '14 Garden St', 'Hanoi', 'Vietnam'),
('fiona_v', 'Fiona', 'Vu', 'fiona@mail.com', '1', '81 River View', 'HCMC', 'Vietnam'),
('giac_l', 'Giac', 'Le', 'giac@mail.com', '1', '2 Pine Lane', 'Da Nang', 'Vietnam'),
('hoa_n', 'Hoa', 'Nguyen', 'hoa@mail.com', '1', '66 Lotus Ave', 'Hue', 'Vietnam'),
('huy_pham', 'Huy', 'Pham', 'huy.pham@newmail.com', '1', '10 Blossom Rd', 'Bien Hoa', 'Vietnam'),
('yen_dinh', 'Yen', 'Dinh', 'yen.dinh@newmail.com', '1', '55 Moon St', 'Can Tho', 'Vietnam'),
('quoc_dang', 'Quoc', 'Dang', 'quoc.dang@newmail.com', '1', '78 Sunny Ave', 'Vung Tau', 'Vietnam'),
('tram_bui', 'Tram', 'Bui', 'tram.bui@newmail.com', '1', '29 Cloud Rd', 'Ha Long', 'Vietnam'),
('viet_ngo', 'Viet', 'Ngo', 'viet.ngo@newmail.com', '1', '11 Star Ln', 'Hai Phong', 'Vietnam'),
('phuong_mai', 'Phuong', 'Mai', 'phuong.mai@newmail.com', '1', '95 Green St', 'Nha Trang', 'Vietnam'),
('loc_huynh', 'Loc', 'Huynh', 'loc.huynh@newmail.com', '1', '18 Ocean Blvd', 'Quy Nhon', 'Vietnam'),
('mai_truong', 'Mai', 'Truong', 'mai.truong@newmail.com', '1', '40 Sunset Dr', 'Da Lat', 'Vietnam');

SELECT * FROM User;

-- =====================================================================
-- 2. User_Phone
-- =====================================================================
CREATE TABLE User_Phone (
    User_ID VARCHAR(10),
    Phone_number VARCHAR(20),
    PRIMARY KEY (User_ID, Phone_number),
    FOREIGN KEY (User_ID) REFERENCES User(User_ID)
);

INSERT INTO User_Phone (User_ID, Phone_number) VALUES
('USR001', '0905123451'),
('USR002', '0916123452'),
('USR003', '0938123453'),
('USR004', '0977123454'),
('USR005', '0901123455'),
('USR006', '0912123456'),
('USR007', '0934123457'),
('USR008', '0971123458'),
('USR009', '0902123459'),
('USR010', '0913123460'),
('USR011', '0935123461'),
('USR012', '0972123462'),
('USR013', '0903123463'),
('USR014', '0914123464'),
('USR015', '0936123465'),
('USR016', '0973123466'),
('USR017', '0904123467'),
('USR018', '0915123468'),
('USR019', '0937123469'),
('USR020', '0974123470'),
('USR021', '0906123471'),
('USR022', '0917123472'),
('USR023', '0939123473'),
('USR024', '0975123474'),
('USR025', '0907123475'),
('USR026', '0918123476'),
('USR027', '0930123477'),
('USR028', '0976123478'),
('USR029', '0908123479'),
('USR030', '0919123480'),
('USR031', '0931123481'),
('USR032', '0970123482');


SELECT * FROM User_Phone;

-- =====================================================================
-- 3. Role
-- =====================================================================
CREATE TABLE Role (
    Role_ID VARCHAR(10) PRIMARY KEY,
    Description VARCHAR(255),
    Role_name VARCHAR(50) NOT NULL,
    Permission VARCHAR(100)
);

DELIMITER //
CREATE TRIGGER trg_Role_ID
BEFORE INSERT ON Role
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Role' FOR UPDATE;
    SET NEW.Role_ID = format_prefix('ROL', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Role';
END //
DELIMITER ;

INSERT INTO Role (Description, Role_name, Permission) VALUES
-- TIER 1: SYSTEM & HIGH-LEVEL ADMINISTRATION
('Full access to all system functions and data', 'SuperAdmin', 'ALL_ACCESS'),
('High-level system administration and configuration', 'SystemAdmin', 'SYS_MANAGE'),
('Manages all user accounts (Create, Read, Update, Delete)', 'UserManager', 'USER_CRUD'),
('Monitors system activity and diagnostics (Read-only)', 'SystemObserver', 'SYS_READ'),
-- TIER 2: CONTENT & PRODUCT MANAGEMENT
('Manages books, collections, and categories data', 'ContentManager', 'CONTENT_EDIT'),
('Reviews and moderates user-generated content/comments', 'ContentModerator', 'CONTENT_MOD'),
('Can view and browse content, no editing rights', 'Viewer', 'BROWSE_ONLY'),
('Manages all book and product related tasks', 'BookManager', 'BOOK_MANAGE'),
-- TIER 3: OPERATIONS & LOGISTICS
('Processes and manages all customer orders', 'OrderManager', 'ORDER_MANAGE'),
('Oversees shipping, delivery, and inventory logistics', 'LogisticsManager', 'SHIP_MANAGE'),
('Handles specific order creation and tracking', 'OrderHandler', 'ORDER_MANAGE'),
-- TIER 4: BUSINESS SUPPORT (FINANCE, MARKETING, SUPPORT)
('Manages finance, accounting, and payment processing', 'FinanceManager', 'FINANCE_HANDLE'),
('Executes marketing campaigns, coupons, and promotions', 'MarketingManager', 'MARKET_MANAGE'),
('Handles customer inquiries and provides technical support', 'CustomerSupport', 'SUPPORT'),
-- TIER 5: EXTERNAL/LOWER LEVEL ROLES (Ensuring 24 total records)
('Regular registered customer who can place orders', 'RegisteredBuyer', 'ORDER_CREATE'),
('Unregistered site visitor (Browse access only)', 'GuestVisitor', 'BROWSE_ONLY'),
('General administrative privileges', 'Admin', 'SYS_MANAGE'),
('Content manager focused on category structure', 'CategoryManager', 'BOOK_MANAGE'),
('Marketing specialist focusing on strategy', 'MarketingSpecialist', 'MARKET_MANAGE'),
('Support agent with view access to user info', 'SupportAgent', 'VIEW_USER_INFO'),
('Finance personnel handling payment records', 'FinanceAdmin', 'FINANCE_HANDLE'),
('General moderator of user content', 'Moderator', 'CONTENT_MOD'),
('General system monitoring and reading', 'Observer', 'SYS_READ'),
('Default access for all new administrative users', 'DefaultAdmin', 'SYS_MANAGE');
SELECT * FROM Role;

-- =====================================================================
-- 4. Administrator
-- =====================================================================
CREATE TABLE Administrator (
    User_ID VARCHAR(10) PRIMARY KEY,
    Approval_authority VARCHAR(100),
    Role_No VARCHAR(10),
    FOREIGN KEY (User_ID) REFERENCES User(User_ID),
    FOREIGN KEY (Role_No) REFERENCES Role(Role_ID)
);

INSERT INTO Administrator (User_ID, Approval_authority, Role_No)
VALUES
-- USR001 là SuperAdmin (Role_ID 1) - Cấp phê duyệt cao nhất (Cấp 3)
('USR001', 3, (SELECT Role_ID FROM Role WHERE Role_name = 'SuperAdmin')),

-- USR002 là SystemAdmin (Role_ID 2) - Cấp phê duyệt Cấp 2
('USR002', 2, (SELECT Role_ID FROM Role WHERE Role_name = 'SystemAdmin')),

-- USR003 là UserManager (Role_ID 3) - Cấp phê duyệt Cấp 1
('USR003', 1, (SELECT Role_ID FROM Role WHERE Role_name = 'UserManager')),

-- USR004 là ContentManager (Role_ID 5) - Cấp phê duyệt Cấp 1
('USR004', 1, (SELECT Role_ID FROM Role WHERE Role_name = 'ContentManager')),

-- USR005 là FinanceManager (Role_ID 12) - Cấp phê duyệt Cấp 2
('USR005', 2, (SELECT Role_ID FROM Role WHERE Role_name = 'FinanceManager'));
SELECT * FROM Administrator;

-- =====================================================================
-- 5. Cart_Item
-- =====================================================================
-- =====================================================================
-- 5. Cart_Item
-- Bảng chi tiết giỏ hàng (Ánh xạ các mặt hàng vào Cart_ID từ bảng Buyer)
-- =====================================================================
DROP TABLE IF EXISTS Cart_Item;
CREATE TABLE Cart_Item (
    Cart_Item_ID VARCHAR(10) PRIMARY KEY,
    Cart_ID VARCHAR(50) NOT NULL, -- Tham chiếu đến Cart_ID của Buyer
    Book_ID VARCHAR(10) NOT NULL,
    Quantity INT CHECK (Quantity > 0),
    Added_date DATETIME DEFAULT NOW(),
    Price DECIMAL(10,2) CHECK (Price >= 0), -- Lưu trữ giá tại thời điểm thêm vào giỏ
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID),
    FOREIGN KEY (Cart_ID) REFERENCES Buyer(Cart_ID) -- FK tham chiếu đến Cart_ID duy nhất trong Buyer
);

DELIMITER //
CREATE TRIGGER trg_Cart_Item_ID
BEFORE INSERT ON Cart_Item
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Cart_Item' FOR UPDATE;
    SET NEW.Cart_Item_ID = format_prefix('CI', seq); -- CIxxx
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Cart_Item';
END //
DELIMITER ;

INSERT INTO Cart_Item (Cart_ID, Book_ID, Quantity, Price, Added_date) VALUES
('CRT001', 'BOK001', 1, 150000.00, '2025-11-10 10:00:00'),
('CRT002', 'BOK004', 2, 180000.00, '2025-11-10 11:30:00'),
('CRT003', 'BOK007', 1, 120000.00, '2025-11-11 09:00:00'),
('CRT004', 'BOK015', 1, 220000.00, '2025-11-11 14:00:00'),
('CRT005', 'BOK008', 3, 110000.00, '2025-11-12 10:15:00'),
('CRT006', 'BOK019', 1, 130000.00, '2025-11-12 11:45:00'),
('CRT007', 'BOK022', 2, 145000.00, '2025-11-13 09:30:00'),
('CRT008', 'BOK029', 1, 170000.00, '2025-11-13 15:00:00'),
('CRT009', 'BOK003', 1, 250000.00, '2025-11-14 10:45:00'),
('CRT010', 'BOK010', 1, 155000.00, '2025-11-14 16:00:00'),
('CRT011', 'BOK023', 2, 100000.00, '2025-11-15 08:00:00'),
('CRT012', 'BOK031', 1, 185000.00, '2025-11-15 11:00:00'),
('CRT013', 'BOK006', 1, 190000.00, '2025-11-16 13:00:00'),
('CRT014', 'BOK014', 1, 75000.00, '2025-11-16 15:30:00'),
('CRT015', 'BOK027', 1, 230000.00, '2025-11-17 10:00:00'),
('CRT016', 'BOK032', 1, 220000.00, '2025-11-17 14:00:00'),
('CRT017', 'BOK002', 2, 165000.00, '2025-11-18 09:30:00'),
('CRT018', 'BOK005', 1, 175000.00, '2025-11-18 11:00:00'),
('CRT019', 'BOK016', 1, 280000.00, '2025-11-19 12:00:00'),
('CRT020', 'BOK028', 1, 150000.00, '2025-11-19 14:00:00'),
('CRT021', 'BOK018', 1, 210000.00, '2025-11-20 08:30:00'),
('CRT022', 'BOK020', 1, 160000.00, '2025-11-20 10:00:00'),
('CRT023', 'BOK024', 1, 200000.00, '2025-11-21 11:00:00'),
('CRT024', 'BOK026', 2, 75000.00, '2025-11-21 14:00:00'),
('CRT025', 'BOK012', 1, 45000.00, '2025-11-22 09:00:00'),
('CRT026', 'BOK021', 1, 140000.00, '2025-11-22 13:00:00'),
('CRT027', 'BOK030', 1, 165000.00, '2025-11-23 10:00:00'),
('CRT028', 'BOK025', 1, 210000.00, '2025-11-23 15:00:00'),
('CRT029', 'BOK011', 2, 45000.00, '2025-11-24 11:00:00'),
('CRT030', 'BOK013', 1, 85000.00, '2025-11-24 14:30:00'),
('CRT031', 'BOK010', 1, 155000.00, '2025-11-25 09:00:00'),
('CRT032', 'BOK009', 1, 150000.00, '2025-11-25 15:00:00');

SELECT * FROM Cart_Item;
-- =====================================================================
-- 6. Buyer
-- =====================================================================
CREATE TABLE Buyer (
    User_ID VARCHAR(50) PRIMARY KEY, 
    Loyalty_point INT DEFAULT 0,
    Cart_ID VARCHAR(50) UNIQUE NOT NULL, 
    Status VARCHAR(50),
    Created_date DATE,
    FOREIGN KEY (User_ID) REFERENCES User(User_ID)
);

DELIMITER //

CREATE TRIGGER trg_Buyer_Insert
BEFORE INSERT ON Buyer
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    -- 1. Tự động sinh Cart_ID (ví dụ: CRT001)
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Cart' FOR UPDATE;
    SET NEW.Cart_ID = format_prefix('CRT', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Cart';
    
    -- 2. Gán giá trị mặc định nếu thiếu
    IF NEW.Loyalty_point IS NULL THEN SET NEW.Loyalty_point = 0; END IF;
    IF NEW.Status IS NULL THEN SET NEW.Status = 'Active'; END IF;
    IF NEW.Created_date IS NULL THEN SET NEW.Created_date = CURRENT_DATE; END IF;
END //

DELIMITER ;

INSERT INTO Buyer (User_ID, Loyalty_point, Cart_ID, Status, Created_date) VALUES
('USR001', 400, 'CRT001', 'Active', '2024-01-06'),
('USR002', 250, 'CRT002', 'Active', '2024-01-07'),
('USR003', 75, 'CRT003', 'Active', '2024-01-08'),
('USR004', 100, 'CRT004', 'Active', '2024-01-01'),
('USR005', 200, 'CRT005', 'Active', '2024-01-02'),
('USR006', 150, 'CRT006', 'Active', '2024-01-03'),
('USR007', 300, 'CRT007', 'Active', '2024-01-04'),
('USR008', 50, 'CRT008', 'Active', '2024-01-05'),
('USR009', 150, 'CRT009', 'Active', '2024-01-10'),
('USR010', 80, 'CRT010', 'Active', '2024-01-12'),
('USR011', 45, 'CRT011', 'Inactive', '2024-02-01'),
('USR012', 99, 'CRT012', 'Active', '2024-03-11'),
('USR013', 30, 'CRT013', 'Active', '2024-02-15'),
('USR014', 60, 'CRT014', 'Suspended', '2024-02-20'),
('USR015', 20, 'CRT015', 'Active', '2024-03-05'),
('USR016', 75, 'CRT016', 'Active', '2024-03-18'),
('USR017', 120, 'CRT017', 'Active', '2024-01-10'),
('USR018', 80, 'CRT018', 'Active', '2024-01-12'),
('USR019', 45, 'CRT019', 'Inactive', '2024-02-01'),
('USR020', 99, 'CRT020', 'Active', '2024-03-11'),
('USR021', 150, 'CRT021', 'Active', '2024-02-15'),
('USR022', 60, 'CRT022', 'Suspended', '2024-02-20'),
('USR023', 30, 'CRT023', 'Active', '2024-03-05'),
('USR024', 75, 'CRT024', 'Active', '2024-03-18'),
('USR025', 180, 'CRT025', 'Active', '2024-04-01'),
('USR026', 110, 'CRT026', 'Active', '2024-04-05'),
('USR027', 65, 'CRT027', 'Active', '2024-04-10'),
('USR028', 210, 'CRT028', 'Active', '2024-04-15'),
('USR029', 90, 'CRT029', 'Active', '2024-04-20'),
('USR030', 140, 'CRT030', 'Inactive', '2024-04-25'),
('USR031', 40, 'CRT031', 'Active', '2024-04-28'),
('USR032', 170, 'CRT032', 'Active', '2024-05-01');

SELECT * FROM Buyer;
-- =====================================================================
-- 7. Publisher
-- =====================================================================
CREATE TABLE Publisher (
    Publisher_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Contact_info VARCHAR(100),
    Email VARCHAR(100),
    Address VARCHAR(200)
);
DELIMITER //
CREATE TRIGGER trg_Publisher_ID
BEFORE INSERT ON Publisher
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Publisher' FOR UPDATE;
    SET NEW.Publisher_ID = format_prefix('PUB', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Publisher';
END //
DELIMITER ;

INSERT INTO Publisher (Contact_info, Email, Address, Name) VALUES
-- CÁC NHÀ XUẤT BẢN QUỐC TẾ (Standardized from initial input)
('contact@harborpress.com', 'info@harborpress.com', '12 King St, London, UK', 'Harbor Press'),
('editorial@aurorapub.com', 'books@aurorapub.com', '88 Sakura Rd, Tokyo, Japan', 'Aurora Publishing'),
('support@greenleaf.com', 'hello@greenleaf.com', '22 Valley Rd, New York, USA', 'GreenLeaf Books'),
('admin@techforge.com', 'contact@techforge.com', '55 Silicon Ave, San Francisco, USA', 'TechForge Media'),
('info@heritagehouse.com', 'contact@heritagehouse.com', '101 Old Town Rd, Boston, USA', 'Heritage House'),
('hello@modernreads.com', 'contact@modernreads.com', '23 Market St, Sydney, Australia', 'ModernReads'),
('asia@inkpress.com', 'info@inkpress.com', '10 Orchid Rd, Singapore', 'InkPress Asia'),
('oceanic@books.com', 'oceanic@books.com', '5 Harbor Way, Auckland, NZ', 'Oceanic Books'),

-- CÁC NHÀ XUẤT BẢN VIỆT NAM (Standardized/Cleaned from phone inputs)
('Phone: 024-3938-2308', 'contact@kimdong.vn', '55 Quang Trung, Ha Noi, Viet Nam', 'Kim Dong Publishing House'),
('Phone: 028-3829-1234', 'info@nxbtresg.vn', '157 Ly Chinh Thang, HCMC, Viet Nam', 'Tre Publishing House'),
('Phone: 024-3868-9876', 'edu@nxbgd.vn', '81 Tran Hung Dao, Ha Noi, Viet Nam', 'Giao Duc Publishing House'),
('Phone: 024-3747-4567', 'ld@nxblđ.vn', '12 Ngo Quyen, Ha Noi, Viet Nam', 'Lao Dong Publishing House'),
('Phone: 0888999000', 'global@penguin.com', 'International Distribution Center', 'Penguin Random House'),
('Phone: 0999000111', 'contact@harper.com', 'US Headquarters Address', 'HarperCollins'),

-- CÁC CÔNG TY PHÁT HÀNH SÁCH/KHÁC (Cleaned from remaining inputs)
('Phone: 0777888999', 'info@fahasa.com', '202 Fahasa Blvd, HCMC, Viet Nam', 'FAHASA Corporation'),
('Phone: 0555666777', 'books@phuongnam.com', '303 Phuong Nam St, HCMC, Viet Nam', 'Phuong Nam Book Co.'),
('Phone: 0444555666', 'lit@vanhoc.vn', '101 Literature Rd, Ha Noi, Viet Nam', 'Van Hoc Bookstore');

SELECT * FROM Publisher;

-- =====================================================================
-- 8. Collection
-- =====================================================================
CREATE TABLE Collection (
    Collection_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Description TEXT,
    Total_volumes INT CHECK (Total_volumes >= 1)
);
DELIMITER //
CREATE TRIGGER trg_Collection_ID
BEFORE INSERT ON Collection
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Collection' FOR UPDATE;
    SET NEW.Collection_ID = format_prefix('COL', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Collection';
END //
DELIMITER ;


INSERT INTO Collection (Name, Description, Total_volumes) VALUES
('Harry Potter Series', 'Fantasy novels by J.K. Rowling', 7),
('Sherlock Holmes Mystery', 'Classic detective stories by Arthur Conan Doyle', 4),
('Doremon Manga', 'Japanese manga series by Fujiko F. Fujio, focusing on comedy and friendship', 10),
('Clean Code & Design', 'Software craftsmanship and best practices by Robert C. Martin', 2),
('Vietnamese Classics Series', 'Collection of essential Vietnamese literary works', 5),
('Legends of Eldoria', 'Epic fantasy saga about ancient magical conflicts', 3),
('Shattered Skies', 'Teen dystopian adventure series involving rebellion and survival', 2),
('Inspector Rowan Files', 'Classic detective mystery series set in 19th-century London', 3),
('Hearts of Hanoi', 'Romantic contemporary series focused on urban life in Vietnam', 2),
('Starbound Imperium', 'Sci-fi space opera trilogy about interstellar war and politics', 3),
('Little Explorers', 'Children illustrated stories for early reading development', 3),
('World History Archive', 'Historical archives and notable events from various eras', 5),
('Professional Business Series', 'Leadership and management fundamentals for executives', 3),
('Tech Essentials', 'Programming and cybersecurity fundamentals for beginners', 5),
('Samurai Chronicles', 'Illustrated samurai adventure manga series', 10),
('Modern Novels Collection', 'A diverse collection of contemporary fiction from global authors', 8),
('Historical Fiction Tales', 'Stories based on real historical events and figures', 4),
('Science Fiction Collection', 'Anthology of classic and modern sci-fi short stories', 6),
('Romance Series Collection', 'Popular romance novels spanning decades', 9),
('Mystery World Series', 'A compilation of thrilling detective and mystery novels', 8),
('Life Stories Biographies', 'Collection of autobiographies and biographies of influential figures', 1),
('Fantasy World Builders', 'Series dedicated to high fantasy and world-building narratives', 7),
('Programming & Security Basics', 'Foundational texts on coding and network security', 4),
('Contemporary Literature', 'Recent works of fiction reflecting current societal themes', 3),
('Detective & Crime Anthologies', 'Selected collections of crime and procedural dramas', 5),
('Young Adult Dystopia', 'Adventure stories set in futuristic, oppressive societies', 2),
('Space Opera Adventure', 'Multi-volume series covering epic interstellar voyages', 6),
('Illustrated Children Classics', 'Re-imagined classic stories with vibrant illustrations', 4),
('Leadership Fundamentals', 'Core books on effective organizational leadership', 3),
('Vietnamese Literary Masterpieces', 'Essential novels and poems from Vietnamese authors', 7);

SELECT * FROM Collection;

-- =====================================================================
-- 9. Category
-- =====================================================================
CREATE TABLE Category (
    Category_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Description TEXT,
    Level INT CHECK (Level BETWEEN 1 AND 4)
);

DELIMITER //
CREATE TRIGGER trg_Category_ID
BEFORE INSERT ON Category
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Category' FOR UPDATE;
    SET NEW.Category_ID = format_prefix('CAT', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Category';
END //
DELIMITER ;


INSERT INTO Category (Name, Description, Level)
VALUES
('Fantasy', 'Magic, adventures, mythical worlds', 1),
('Science Fiction', 'Futuristic technology, space, speculative worlds', 1),
('Mystery', 'Detective stories, crime solving', 1),
('Romance', 'Love stories, emotional plots', 1),
('Young Adult', 'Teen-focused drama, growth themes', 1),
('Children', 'Books for young readers', 1),
('History', 'Historical events, biographies', 1),
('Business', 'Finance, management, leadership', 1),
('Technology', 'Programming, computer science, IT', 1),
('Manga', 'Japanese comic-style illustrated books', 1),
('High Fantasy', 'Epic worlds, ancient magic, heroic quests', 2),      -- 11
('Urban Fantasy', 'Magic in modern-day settings', 2),                  -- 12
('Space Opera', 'Large-scale interstellar adventure', 2),              -- 13
('Cyberpunk', 'Dystopian tech-heavy world', 2),                        -- 14
('Detective Noir', 'Moody tone, classic noir mysteries', 2),           -- 15
('Romantic Comedy', 'Light-hearted romance stories', 2),               -- 16
('Teen Sci-Fi', 'Science fiction for young adults', 2),                -- 17
('Historical Biography', 'Life stories of historical figures', 2),     -- 18
('Software Engineering', 'Programming, dev practices', 2),             -- 19
('Shonen', 'Action-packed young male manga genre', 2);                 -- 20


SELECT * FROM Category;

-- =====================================================================
-- 10. CategoryHasSub
-- =====================================================================
CREATE TABLE CategoryHasSub (
    SubCategoryID VARCHAR(10) PRIMARY KEY,
    ParentCategoryID VARCHAR(10) NOT NULL,
    FOREIGN KEY (SubCategoryID) REFERENCES Category(Category_ID),
    FOREIGN KEY (ParentCategoryID) REFERENCES Category(Category_ID)
);

DELIMITER //

CREATE TRIGGER trg_Fix_CategorySub_Format
BEFORE INSERT ON CategoryHasSub
FOR EACH ROW
BEGIN
    SET NEW.SubCategoryID = CONCAT('CAT', LPAD( NEW.SubCategoryID , 3, '0'));
    SET NEW.ParentCategoryID = CONCAT('CAT', LPAD( NEW.ParentCategoryID , 3, '0'));
END //

DELIMITER ;

INSERT INTO CategoryHasSub VALUES
(11, 1), -- High Fantasy → Fantasy
(12, 1), -- Urban Fantasy → Fantasy
(13, 2), -- Space Opera → Sci-Fi
(14, 2), -- Cyberpunk → Sci-Fi
(15, 3), -- Detective Noir → Mystery
(16, 4), -- Romantic Comedy → Romance
(17, 5), -- Teen Sci-Fi → Young Adult
(18, 7), -- Biography → History
(19, 9), -- Software Engineering → Technology
(20, 10); -- Shonen → Manga
SELECT * FROM CategoryHasSub;


-- =====================================================================
-- 11. Book
-- =====================================================================
CREATE TABLE Book (
    Book_ID VARCHAR(10) PRIMARY KEY,
    Title VARCHAR(255) NOT NULL,
    ISBN VARCHAR(20) UNIQUE NOT NULL,
    Stock_quantity INT DEFAULT 0 CHECK (Stock_quantity >= 0),
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    Publication_date DATE,
    PID VARCHAR(10),
    CID VARCHAR(10),
    Cover_URL VARCHAR(255),
    FOREIGN KEY (PID) REFERENCES Publisher(Publisher_ID),
    FOREIGN KEY (CID) REFERENCES Collection(Collection_ID)
);

DELIMITER //
CREATE TRIGGER trg_Book_ID
BEFORE INSERT ON Book
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Book' FOR UPDATE;
    SET NEW.Book_ID = format_prefix('BOK', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Book';
END //
DELIMITER ;

INSERT INTO Book (Title, ISBN, Stock_quantity, Price, Publication_date, PID, CID, Cover_URL)
-- 1. FANTASY & SCI-FI
SELECT 'Harry Potter and the Philosopher''s Stone', '9780747532699', 50, 150000.00, '1997-06-26', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134201-7ras8-m541de4m6c5f3f.webp'
FROM Publisher P, Collection C WHERE P.Name='Tre Publishing House' AND C.Name='Harry Potter Series'
UNION ALL
SELECT 'The Chamber of Secrets (HP Book 2)', '9780747538493', 45, 165000.00, '1998-07-02', P.Publisher_ID, C.Collection_ID, 'https://salt.tikicdn.com/cache/750x750/ts/product/f5/4d/12/41c3213979da25de416899607e922411.jpg.webp'
FROM Publisher P, Collection C WHERE P.Name='Tre Publishing House' AND C.Name='Harry Potter Series'
UNION ALL
SELECT 'The Emerald City (Eldoria Saga Vol. 1)', '9780618574971', 60, 250000.00, '2020-01-10', P.Publisher_ID, C.Collection_ID, 'https://parigibooks.cdn.bibliopolis.com/pictures/29635.jpg?auto=webp&v=1514500377'
FROM Publisher P, Collection C WHERE P.Name='Heritage House' AND C.Name='Legends of Eldoria'
UNION ALL
SELECT 'Starbound Imperium: The Genesis', '9781234567890', 40, 180000.00, '2023-11-15', P.Publisher_ID, C.Collection_ID, 'https://store.asmodee.com/cdn/shop/files/ESGNS09EN-image0_2000_1500x.jpg?v=1706713703'
FROM Publisher P, Collection C WHERE P.Name='TechForge Media' AND C.Name='Starbound Imperium'
UNION ALL
SELECT 'The Galactic Frontier (Book 2)', '9781234567891', 35, 175000.00, '2024-03-20', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/71ID9mZ3JLL._SY522_.jpg'
FROM Publisher P, Collection C WHERE P.Name='TechForge Media' AND C.Name='Starbound Imperium'
UNION ALL
SELECT 'A Journey Through The Universe by New Scientist', '9781234567892', 55, 190000.00, '2022-09-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134201-7r98o-lwo3tparcdtbe0.webp'
FROM Publisher P, Collection C WHERE P.Name='Aurora Publishing' AND C.Name='Science Fiction Collection'
-- CẦN THÊM UNION ALL NỐI VỚI KHỐI TIẾP THEO
UNION ALL 
-- 2. MYSTERY & DETECTIVE
SELECT 'The Adventures of Sherlock Holmes', '9780141034355', 30, 120000.00, '1892-10-14', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/a-cAAeSwjIlpDs-p/s-l1600.webp'
FROM Publisher P, Collection C WHERE P.Name='Kim Dong Publishing House' AND C.Name='Sherlock Holmes Mystery'
UNION ALL
SELECT 'A Study in Scarlet (Sherlock Holmes)', '9780140437592', 25, 110000.00, '1887-12-01', P.Publisher_ID, C.Collection_ID, 'https://salt.tikicdn.com/cache/750x750/ts/product/54/96/e1/a79bf206297cbd3ead9ca86afec83fa8.jpg.webp'
FROM Publisher P, Collection C WHERE P.Name='Kim Dong Publishing House' AND C.Name='Sherlock Holmes Mystery'
UNION ALL
SELECT 'The Sign of Four (Sherlock Holmes)', '9780140439084', 40, 135000.00, '1890-02-01', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/2LEAAeSwBZtpF5yW/s-l1600.webp'
FROM Publisher P, Collection C WHERE P.Name='Harbor Press' AND C.Name='Sherlock Holmes Mystery'
UNION ALL
SELECT 'The Hound of the Baskervilles', '9780141040370', 38, 160000.00, '1902-03-25', P.Publisher_ID, C.Collection_ID, 'https://cdn2.penguin.com.au/covers/original/9780241734315.jpg'
FROM Publisher P, Collection C WHERE P.Name='Harbor Press' AND C.Name='Sherlock Holmes Mystery' 
UNION ALL
-- 3. MANGA & CHILDREN 
SELECT 'Doremon Vol.1 (Original)', '9784091400012', 100, 45000.00, '1970-01-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134207-7ras8-m0j3fs5b8yy5d6@resize_w900_nl.webp'
FROM Publisher P, Collection C WHERE P.Name='Kim Dong Publishing House' AND C.Name='Doremon Manga'
UNION ALL
SELECT 'Doremon Vol.2 (Original)', '9784091400029', 95, 45000.00, '1970-02-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134207-7ras8-m0j3ev580gz1c3.webp'
FROM Publisher P, Collection C WHERE P.Name='Kim Dong Publishing House' AND C.Name='Doremon Manga'
UNION ALL
SELECT 'Little Explorers: Trip to the Moon', '9781234567895', 70, 85000.00, '2019-10-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/810m4xr2x1L._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='GreenLeaf Books' AND C.Name='Little Explorers'
UNION ALL
SELECT 'The Way of the Blade Vol. 1 (Samurai)', '9781234567896', 50, 75000.00, '2021-08-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/81nPyoz9pPL.jpg'
FROM Publisher P, Collection C WHERE P.Name='InkPress Asia' AND C.Name='Samurai Chronicles'
UNION ALL -- CẦN THÊM UNION ALL NỐI VỚI KHỐI TIẾP THEO
-- 4. TECHNOLOGY & BUSINESS
SELECT 'Clean Code', '9780132350884', 25, 220000.00, '2023-08-11', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/ed1c9cedd33b453763dee3b1d6cab35d.webp'
FROM Publisher P, Collection C WHERE P.Name='Giao Duc Publishing House' AND C.Name='Clean Code & Design'
UNION ALL
SELECT 'The Pragmatic Programmer: Your Journey To Mastery', '9780135957059', 20, 280000.00, '1999-10-30', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/fnoAAOSwHzBmCVTx/s-l1600.webp'
FROM Publisher P, Collection C WHERE P.Name='Giao Duc Publishing House' AND C.Name='Programming & Security Basics'
UNION ALL
SELECT 'Effective Leadership: Principles and Practice', '9781234567897', 35, 195000.00, '2022-04-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/4b942d9e3059dab083a2e9f393f80e22@resize_w900_nl.webp'
FROM Publisher P, Collection C WHERE P.Name='Harbor Press' AND C.Name='Professional Business Series'
UNION ALL
SELECT 'Mastering Python for Data Science', '9781234567898', 40, 210000.00, '2023-01-20', P.Publisher_ID, C.Collection_ID, 'https://imgv2-1-f.scribdassets.com/img/document/879105792/original/c9f898886e/1?v=1'
FROM Publisher P, Collection C WHERE P.Name='TechForge Media' AND C.Name='Tech Essentials'
UNION ALL -- CẦN THÊM UNION ALL NỐI VỚI KHỐI TIẾP THEO
-- 5. ROMANCE & DYSTOPIAN
SELECT 'Hanoi Love Story Vol. 1: The First Date', '9781234567899', 50, 130000.00, '2023-05-01', P.Publisher_ID, C.Collection_ID, 'https://www.netabooks.vn/Data/Sites/1/Product/41498/chuyen-nguoi-ha-noi-01.jpg'
FROM Publisher P, Collection C WHERE P.Name='Tre Publishing House' AND C.Name='Hearts of Hanoi'
UNION ALL
SELECT 'Shattered Skies: The Gilded Cage', '9781234568000', 30, 160000.00, '2020-03-15', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/oXUAAeSwBYdpElTn/s-l1600.webp'
FROM Publisher P, Collection C WHERE P.Name='GreenLeaf Books' AND C.Name='Shattered Skies'
UNION ALL
SELECT 'Whispers of the Past (Romance Vol. 1)', '9781234568001', 45, 140000.00, '2024-01-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/71QdPKIr6kL._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='ModernReads' AND C.Name='Romance Series Collection'
UNION ALL
SELECT 'Eternal Promise: A Contemporary Romance', '9781234568002', 40, 145000.00, '2024-03-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/61-PmTebKiL._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='ModernReads' AND C.Name='Romance Series Collection'
UNION ALL -- CẦN THÊM UNION ALL NỐI VỚI KHỐI TIẾP THEO
-- 6. HISTORY & VIETNAMESE LITERATURE
SELECT 'Truyện Kiều (Nguyễn Du)', '9786043210018', 60, 100000.00, '1820-01-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134201-7ras8-m0jxruhxhwgff6.webp'
FROM Publisher P, Collection C WHERE P.Name='Van Hoc Bookstore' AND C.Name='Vietnamese Classics Series'
UNION ALL
SELECT 'The French Revolution: A Historical Review', '9781234568003', 30, 200000.00, '2018-05-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/61lxLN+skgL._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='Heritage House' AND C.Name='World History Archive'
UNION ALL
SELECT 'The American Civil War: Causes and Battles', '9781234568004', 35, 210000.00, '2019-11-01', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/715HieFWbGL._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='Heritage House' AND C.Name='World History Archive'
UNION ALL
SELECT 'Chí Phèo (Nam Cao)', '9786043210025', 70, 75000.00, '1941-01-01', P.Publisher_ID, C.Collection_ID, 'https://product.hstatic.net/200000017360/product/chi-pheo_72e3f1370e484cf49b0fc94ee4ce0f80_master.jpg'
FROM Publisher P, Collection C WHERE P.Name='Lao Dong Publishing House' AND C.Name='Vietnamese Literary Masterpieces'
UNION ALL
-- 7. GENERAL (Biographies, Contemporary, Anthologies)
SELECT 'Becoming by Michelle Obama', '9781524763138', 40, 230000.00, '2018-11-13', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/ef01e3591f29f87a4649b2bfd5f304db.webp'
FROM Publisher P, Collection C WHERE P.Name='HarperCollins' AND C.Name='Life Stories Biographies'
UNION ALL
SELECT 'The Silent Patient (Thriller)', '9781250301697', 55, 150000.00, '2019-02-05', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134201-7r98o-lti8wrrvakzte0.webp'
FROM Publisher P, Collection C WHERE P.Name='Penguin Random House' AND C.Name='Contemporary Literature'
UNION ALL
SELECT 'Gone Girl (Crime Mystery)', '9780307588364', 50, 170000.00, '2012-05-24', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/d3oAAeSwANVpHoeY/s-l1600.webp'
FROM Publisher P, Collection C WHERE P.Name='Penguin Random House' AND C.Name='Detective & Crime Anthologies'
UNION ALL
SELECT 'Where the Crawdads Sing', '9780735219090', 65, 165000.00, '2018-08-14', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/sg-11134201-22110-nfmw0pm6wpjv22.webp'
FROM Publisher P, Collection C WHERE P.Name='HarperCollins' AND C.Name='Modern Novels Collection'
UNION ALL -- CẦN THÊM UNION ALL NỐI VỚI KHỐI TIẾP THEO
-- 8. REMAINING (Mystery, Sci-Fi, Children)
SELECT 'The Girl with the Dragon Tattoo', '9780307474278', 40, 185000.00, '2005-08-16', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/M/MV5BMTczNDk4NTQ0OV5BMl5BanBnXkFtZTcwNDAxMDgxNw@@._V1_.jpg'
FROM Publisher P, Collection C WHERE P.Name='FAHASA Corporation' AND C.Name='Mystery World Series'
UNION ALL
SELECT 'Dune (Frank Herbert)', '9780441172719', 45, 220000.00, '1965-08-01', P.Publisher_ID, C.Collection_ID, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lzhhstz7ll593b.webp'
FROM Publisher P, Collection C WHERE P.Name='Phuong Nam Book Co.' AND C.Name='Space Opera Adventure'
UNION ALL
SELECT 'The Little Prince (Le Petit Prince)', '9780156012195', 80, 90000.00, '1943-04-06', P.Publisher_ID, C.Collection_ID, 'https://m.media-amazon.com/images/I/61NGp-UxolL._AC_UF1000,1000_QL80_.jpg'
FROM Publisher P, Collection C WHERE P.Name='FAHASA Corporation' AND C.Name='Illustrated Children Classics'
UNION ALL
SELECT 'Goodnight Moon (Children''s Classic)', '9780694003613', 90, 75000.00, '1947-09-03', P.Publisher_ID, C.Collection_ID, 'https://i.ebayimg.com/images/g/CwAAAeSwkC9nxwf6/s-l960.webp'
FROM Publisher P, Collection C WHERE P.Name='GreenLeaf Books' AND C.Name='Illustrated Children Classics';
SELECT * FROM Book;

-- =====================================================================
-- 12. Author
-- =====================================================================
CREATE TABLE Author (
    Author_ID VARCHAR(10) PRIMARY KEY,
    First_name VARCHAR(50),
    Last_name VARCHAR(50),
    Pen_name VARCHAR(50),
    YOB SMALLINT
);

DELIMITER //
CREATE TRIGGER trg_Author_ID
BEFORE INSERT ON Author
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Author' FOR UPDATE;
    SET NEW.Author_ID = format_prefix('AUT', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Author';
END //
DELIMITER ;

INSERT INTO Author (First_name, Last_name, Pen_name, YOB)
VALUES
('Joanne', 'Rowling', 'J.K. Rowling', 1965),
('Arthur', 'Conan Doyle', NULL, 1859),
('Fujiko', 'Fujio', NULL, 1933),
('Robert', 'Martin', 'Uncle Bob', 1952),
('Evelyn', 'Hart', 'E. Hart', 1982),
('Kaito', 'Mori', 'K. Mori', 1978),
('Lucas', 'Bennett', NULL, 1975),
('Minh', 'Tran', 'M. T. Lien', 1990),
('Haruto', 'Sato', NULL, 1988),
('Sarah', 'Nguyen', NULL, 1985),
('Oliver', 'Grant', NULL, 1970),
('Emily', 'Woods', NULL, 1992),
('Nam', 'Cao', NULL, 1917),
('Ngo', 'Tat To', NULL, 1893),
('Stephen', 'King', NULL, 1947),
('Agatha', 'Christie', NULL, 1890),
('J.R.R.', 'Tolkien', NULL, 1892),
('George', 'Orwell', NULL, 1903),
('Jane', 'Austen', NULL, 1775),
('Mark', 'Twain', NULL, 1835),
('Nguyen', 'Nhat Anh', NULL, 1955),
('Dinh', 'Quang', 'D. Q. T.', 1972),
('Thao', 'Trinh', NULL, 1980),
('Thanh', 'Tung', 'T. T. M.', 1968),
('Alex', 'Chen', 'A. Chen', 1995),
('Zoe', 'Miller', NULL, 1987),
('Ivan', 'Petrov', NULL, 1960),
('Sofia', 'Reyes', NULL, 1991),
('David', 'Johnson', 'D. J.', 1958),
('Linh', 'Hoang', 'H. L. T.', 1994),
('Eric', 'Stone', NULL, 1973),
('Maya', 'Verma', NULL, 1983);

SELECT * FROM Author;

-- =====================================================================
-- 13. Author_Specialty
-- =====================================================================
CREATE TABLE Author_Specialty (
    Author_ID VARCHAR(10),
    Specialty VARCHAR(50),
    PRIMARY KEY (Author_ID, Specialty),
    FOREIGN KEY (Author_ID) REFERENCES Author(Author_ID)
);
INSERT INTO Author_Specialty (Author_ID, Specialty) VALUES
('AUT001', 'Fantasy Literature'),            -- Joanne Rowling
('AUT002', 'Classic Detective Fiction'),     -- Arthur Conan Doyle
('AUT003', 'Manga & Children Literature'),   -- Fujiko Fujio
('AUT004', 'Software Engineering'),          -- Robert Martin
('AUT005', 'Young Adult Dystopian'),         -- Evelyn Hart
('AUT006', 'Japanese Comics (Seinen)'),      -- Kaito Mori
('AUT007', 'Science Fiction'),               -- Lucas Bennett
('AUT008', 'Vietnamese Contemporary Romance'),-- Minh Tran
('AUT009', 'Japanese Culture & History'),    -- Haruto Sato
('AUT010', 'Contemporary Fiction'),          -- Sarah Nguyen
('AUT011', 'Historical Fiction'),            -- Oliver Grant
('AUT012', 'Children Illustrated Books'),    -- Emily Woods
('AUT013', 'Vietnamese Realism'),            -- Nam Cao
('AUT014', 'Vietnamese Social Critique'),    -- Ngo Tat To
('AUT015', 'Horror & Suspense'),             -- Stephen King
('AUT016', 'Mystery & Crime Novels'),        -- Agatha Christie
('AUT017', 'Epic Fantasy'),                  -- J.R.R. Tolkien
('AUT018', 'Dystopian Classics'),            -- George Orwell
('AUT019', 'English Literary Classics'),     -- Jane Austen
('AUT020', 'American Humorous Literature'),  -- Mark Twain
('AUT021', 'Vietnamese Young Adult'),        -- Nguyen Nhat Anh
('AUT022', 'Vietnamese Historical Romance'), -- Dinh Quang
('AUT023', 'Poetry & Essays'),               -- Thao Trinh
('AUT024', 'Self-Help & Motivation'),        -- Thanh Tung
('AUT025', 'Digital Marketing'),             -- Alex Chen
('AUT026', 'Psychological Thrillers'),       -- Zoe Miller
('AUT027', 'Russian Literature'),            -- Ivan Petrov
('AUT028', 'Latin American Literature'),     -- Sofia Reyes
('AUT029', 'Business Leadership'),           -- David Johnson
('AUT030', 'Vietnamese War Literature'),     -- Linh Hoang
('AUT031', 'Computer Security'),             -- Eric Stone
('AUT032', 'Historical Biographies');        -- Maya Verma
SELECT * FROM Author_Specialty;
-- =====================================================================
-- 14. Book_Author
-- =====================================================================
CREATE TABLE Book_Author (
    Book_ID VARCHAR(10),
    Author_ID VARCHAR(10),
    PRIMARY KEY (Book_ID, Author_ID),
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID),
    FOREIGN KEY (Author_ID) REFERENCES Author(Author_ID)
);

INSERT INTO Book_Author (Book_ID, Author_ID)
-- 1. Fantasy & Sci-Fi (Rowling, Tolkien, Lucas Bennett)
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title = 'Harry Potter and the Philosopher''s Stone' AND A.Last_name='Rowling' -- SỬA: Dùng Last_name
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title = 'The Chamber of Secrets (HP Book 2)' AND A.Last_name='Rowling' -- SỬA: Dùng Last_name
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'The Emerald City (Eldoria Saga Vol. 1)' AND A.Last_name='Tolkien'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Starbound Imperium: The Genesis' AND A.Last_name='Bennett'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'The Galactic Frontier (Book 2)' AND A.Last_name='Bennett'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'The Crystal Planet of Kepler-186f' AND A.Last_name='Bennett'
UNION ALL -- Nối Khối 1 và Khối 2

-- 2. Mystery (Conan Doyle, Christie)
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title='The Adventures of Sherlock Holmes' AND A.Last_name='Conan Doyle'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'A Study in Scarlet (Sherlock Holmes)' AND A.Last_name='Conan Doyle'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Inspector Rowan: The First Clue' AND A.Last_name='Christie'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Inspector Rowan: The Missing Heir' AND A.Last_name='Christie'
UNION ALL -- Nối Khối 2 và Khối 3

-- 3. Manga & Children (Fujio, Mori, Woods)
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Doremon Vol.1 (Original)' AND A.Last_name='Fujio'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Doremon Vol.2 (Original)' AND A.Last_name='Fujio'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Little Explorers: Trip to the Moon' AND A.Last_name='Woods'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'The Way of the Blade Vol. 1 (Samurai)' AND A.Last_name='Mori'
UNION ALL -- Nối Khối 3 và Khối 4

-- 4. Tech & Business (Martin, Johnson, Stone)
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Clean Code: Handbook of Agile Craftsmanship' AND A.Last_name='Martin' -- SỬA: Dùng Last_name 'Martin' thay vì Pseudonym
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'The Pragmatic Programmer%' AND A.Last_name='Martin'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Effective Leadership: Principles and Practice' AND A.Last_name='Johnson'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Mastering Python for Data Science' AND A.Last_name='Stone'
UNION ALL -- Nối Khối 4 và Khối 5

-- 5. Vietnamese Lit (Minh Tran, Nam Cao)
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Hanoi Love Story Vol. 1: The First Date' AND A.Last_name='Tran'
UNION ALL
SELECT B.Book_ID, A.Author_ID
FROM Book B, Author A
WHERE B.Title LIKE 'Chí Phèo (Nam Cao)' AND A.Last_name='Cao';
SELECT * FROM Book_Author;

-- =====================================================================
-- 15. Book_Category
-- =====================================================================
CREATE TABLE Book_Category (
    Book_ID VARCHAR(10),
    Category_ID VARCHAR(10),
    PRIMARY KEY (Book_ID, Category_ID),
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID),
    FOREIGN KEY (Category_ID) REFERENCES Category(Category_ID)
);

INSERT INTO Book_Category (Book_ID, Category_ID)
-- =======================================================================
-- 1. FANTASY & HIGH FANTASY (CAT001, CAT011)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Harry Potter 1, 2
FROM Book B, Category C 
WHERE B.Title LIKE 'Harry Potter%' AND C.Name IN ('Fantasy', 'High Fantasy')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- The Emerald City (Tolkien)
FROM Book B, Category C 
WHERE B.Title LIKE 'The Emerald City%' AND C.Name IN ('Fantasy', 'High Fantasy')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- The Fellowship of the Ring (Thêm để đủ)
FROM Book B, Category C 
WHERE B.Title LIKE 'The Fellowship of the Ring%' AND C.Name IN ('Fantasy', 'High Fantasy')

UNION ALL
-- =======================================================================
-- 2. SCI-FI & SPACE OPERA (CAT002, CAT013)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Starbound Imperium 1, 2, The Crystal Planet
FROM Book B, Category C 
WHERE B.Title LIKE 'Starbound Imperium%' OR B.Title LIKE 'The Crystal Planet%' 
AND C.Name IN ('Science Fiction', 'Space Opera')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Dune
FROM Book B, Category C 
WHERE B.Title LIKE 'Dune (Frank Herbert)' AND C.Name IN ('Science Fiction', 'Space Opera')

UNION ALL
-- =======================================================================
-- 3. MYSTERY & DETECTIVE NOIR (CAT003, CAT015)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Sherlock Holmes
FROM Book B, Category C 
WHERE B.Title LIKE '%Sherlock Holmes%' AND C.Name IN ('Mystery', 'Detective Noir')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Inspector Rowan
FROM Book B, Category C 
WHERE B.Title LIKE 'Inspector Rowan:%' AND C.Name IN ('Mystery', 'Detective Noir')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Gone Girl, Silent Patient, Dragon Tattoo
FROM Book B, Category C 
WHERE B.Title IN ('Gone Girl (Crime Mystery)', 'The Silent Patient (Thriller)', 'The Girl with the Dragon Tattoo') 
AND C.Name IN ('Mystery', 'Detective Noir')

UNION ALL
-- =======================================================================
-- 4. MANGA & CHILDREN (CAT010, CAT006)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Doremon 1, 2
FROM Book B, Category C 
WHERE B.Title LIKE 'Doremon Vol.%' AND C.Name IN ('Manga', 'Children')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- The Way of the Blade
FROM Book B, Category C 
WHERE B.Title LIKE 'The Way of the Blade%' AND C.Name IN ('Manga', 'Shonen')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Little Explorers, Little Prince, Goodnight Moon
FROM Book B, Category C 
WHERE B.Title IN ('Little Explorers: Trip to the Moon', 'The Little Prince (Le Petit Prince)', 'Goodnight Moon (Children''s Classic)') 
AND C.Name IN ('Children')

UNION ALL
-- =======================================================================
-- 5. TECHNOLOGY & BUSINESS (CAT009, CAT008)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Clean Code, Pragmatic Programmer (Tech + Software Eng)
FROM Book B, Category C 
WHERE B.Title LIKE '%Code%' OR B.Title LIKE '%Pragmatic Programmer%' 
AND C.Name IN ('Technology', 'Software Engineering')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Mastering Python
FROM Book B, Category C 
WHERE B.Title LIKE 'Mastering Python%' AND C.Name IN ('Technology')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Effective Leadership
FROM Book B, Category C 
WHERE B.Title LIKE 'Effective Leadership%' AND C.Name IN ('Business', 'Leadership Fundamentals')

UNION ALL
-- =======================================================================
-- 6. HISTORY & LITERATURE (CAT007, CAT018)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- French Revolution, Civil War (History)
FROM Book B, Category C 
WHERE B.Title LIKE '%Revolution%' OR B.Title LIKE '%Civil War%' 
AND C.Name IN ('History')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Becoming (Biography)
FROM Book B, Category C 
WHERE B.Title LIKE 'Becoming by Michelle Obama' AND C.Name IN ('History', 'Historical Biography')

UNION ALL
-- =======================================================================
-- 7. ROMANCE & YOUNG ADULT (CAT004, CAT005)
-- =======================================================================
SELECT B.Book_ID, C.Category_ID -- Hanoi Love Story (Romance)
FROM Book B, Category C 
WHERE B.Title LIKE 'Hanoi Love Story%' AND C.Name IN ('Romance', 'Romantic Comedy')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Shattered Skies (YA)
FROM Book B, Category C 
WHERE B.Title LIKE 'Shattered Skies:%' AND C.Name IN ('Young Adult', 'Teen Sci-Fi')
UNION ALL
SELECT B.Book_ID, C.Category_ID -- Whispers, Eternal Promise (Romance)
FROM Book B, Category C 
WHERE B.Title IN ('Whispers of the Past (Romance Vol. 1)', 'Eternal Promise: A Contemporary Romance') 
AND C.Name IN ('Romance');
SELECT * FROM Book_Category;

-- =====================================================================
-- 16. Wishlist
-- =====================================================================
DROP TABLE IF EXISTS Wishlist;

CREATE TABLE Wishlist (
    Wishlist_ID VARCHAR(10) PRIMARY KEY,
    Buyer_ID VARCHAR(10) NOT NULL,
    Name VARCHAR(100),
    Description TEXT,
    Created_date DATE DEFAULT (CURRENT_DATE),
    Last_updated DATE,
    FOREIGN KEY (Buyer_ID) REFERENCES Buyer(User_ID)
);

DROP TRIGGER IF EXISTS trg_Wishlist_ID;
DELIMITER //
CREATE TRIGGER trg_Wishlist_ID
BEFORE INSERT ON Wishlist
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Wishlist' FOR UPDATE;
    SET NEW.Wishlist_ID = format_prefix('WSH', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Wishlist';
END //
DELIMITER ;


INSERT INTO Wishlist (Buyer_ID, Name, Description, Created_date, Last_updated) VALUES
-- 1 - 16: Original Records
('USR001', 'Fantasy Must-Reads', 'Epic and high fantasy novels yet to be purchased', '2024-05-10', '2024-11-15'),
('USR002', 'Tech Books for 2025', 'Latest programming and AI books', '2024-04-20', '2024-11-01'),
('USR003', 'Vietnamese Literature', 'Collection of classic Vietnamese literary works', '2024-06-01', '2024-06-01'),
('USR004', 'Sherlock Holmes Collection', 'Detective stories by Arthur Conan Doyle', '2024-03-15', '2024-10-25'),
('USR005', 'Children\'s Books', 'Manga and illustrated books for young readers', '2024-07-10', '2024-11-17'),
('USR006', 'Dystopian Novels', 'Science fiction novels set in oppressive societies', '2024-08-05', '2024-08-05'),
('USR007', 'Business Strategy', 'Books on leadership and corporate management', '2024-02-01', '2024-09-09'),
('USR008', 'Manga Series to Complete', 'Manga volumes needed to complete current collections', '2024-09-15', '2024-11-12'),
('USR009', 'History Archives', 'Historical archives and influential biographies', '2024-05-05', '2024-10-01'),
('USR010', 'Romantic Comedies', 'Light-hearted contemporary romance novels', '2024-03-25', '2024-05-25'),
('USR011', 'To Read Next', 'Prioritized books for current month reading list', '2024-10-01', '2024-11-16'),
('USR012', 'Crime & Thriller', 'Suspenseful and crime procedural fiction', '2024-01-15', '2024-07-20'),
('USR013', 'Educational Resources', 'Books for personal development and academic study', '2024-04-10', '2024-08-15'),
('USR014', 'Gifts for Friends', 'Books intended to be purchased as gifts', '2024-06-20', '2024-10-30'),
('USR015', 'Sci-Fi Classics', 'Core works of classic science fiction', '2024-09-01', '2024-11-05'),
('USR016', 'Vietnamese Authors', 'Literature written by famous Vietnamese writers', '2024-11-01', '2024-11-17'),
('USR017', 'Self-Improvement', 'Psychology, productivity, and motivation books', '2024-03-01', '2024-11-03'),
('USR018', 'Classic Literature', 'Novels by Austen, Dickens, and other classics', '2024-02-10', '2024-08-20'),
('USR019', 'Horror Novels', 'Stephen King and other modern horror writers', '2024-07-25', '2024-10-10'),
('USR020', 'Cooking & Recipes', 'Cookbooks, baking, and culinary arts', '2024-09-05', '2024-09-05'),
('USR021', 'Art & Photography', 'Books on visual arts, design, and history', '2024-04-15', '2024-06-18'),
('USR022', 'Travel Guides', 'Books for upcoming trips and destination research', '2024-01-20', '2024-05-29'),
('USR023', 'Biographies & Memoirs', 'Life stories of political and cultural figures', '2024-08-10', '2024-11-17'),
('USR024', 'Non-Fiction Essays', 'Collection of argumentative and philosophical essays', '2024-05-22', '2024-10-15'),
('USR025', 'Cybersecurity Reads', 'Advanced books on network security and hacking', '2024-10-18', '2024-11-10'),
('USR026', 'Poetry Collections', 'Modern and classical poetry anthologies', '2024-03-08', '2024-04-04'),
('USR027', 'Finance & Investing', 'Books on personal finance, stocks, and real estate', '2024-11-10', '2024-11-10'),
('USR028', 'Vietnamese History', 'In-depth studies on historical periods in Vietnam', '2024-07-01', '2024-09-01'),
('USR029', 'Language Learning', 'Textbooks and guides for foreign language acquisition', '2024-02-25', '2024-03-25'),
('USR030', 'Comic Book Heroes', 'Graphic novels and collected comic editions', '2024-09-28', '2024-11-17'),
('USR031', 'Nature & Wildlife', 'Books on biology, ecology, and natural history', '2024-04-05', '2024-08-08'),
('USR032', 'Architecture & Design', 'Books focused on building design and interior spaces', '2024-01-01', '2024-07-07');
SELECT * FROM Wishlist;


-- =====================================================================
-- 17. Book_Wishlist
-- =====================================================================
CREATE TABLE Book_Wishlist (
    Wishlist_ID VARCHAR(10),
    Book_ID VARCHAR(10),
    PRIMARY KEY (Wishlist_ID, Book_ID),
    FOREIGN KEY (Wishlist_ID) REFERENCES Wishlist(Wishlist_ID),
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID)
);

INSERT INTO Book_Wishlist (Wishlist_ID, Book_ID) VALUES
-- Gán 1-1 cho 16 bản ghi đầu tiên
('WSH001', 'BOK001'), -- Fantasy Must-Reads -> Harry Potter 1
('WSH002', 'BOK017'), -- Tech Books -> Clean Code
('WSH003', 'BOK029'), -- Vietnamese Lit -> Truyện Kiều
('WSH004', 'BOK007'), -- Sherlock Holmes -> Adventures of Sherlock Holmes
('WSH005', 'BOK013'), -- Children's Books -> Little Explorers
('WSH006', 'BOK020'), -- Dystopian -> Shattered Skies
('WSH007', 'BOK019'), -- Business Strategy -> Effective Leadership
('WSH008', 'BOK014'), -- Manga Series -> Way of the Blade
('WSH009', 'BOK023'), -- History Archives -> French Revolution
('WSH010', 'BOK021'), -- Romantic Comedies -> Hanoi Love Story 1
('WSH011', 'BOK028'), -- To Read Next -> Gone Girl
('WSH012', 'BOK031'), -- Crime & Thriller -> Dragon Tattoo
('WSH013', 'BOK018'), -- Educational -> Pragmatic Programmer
('WSH014', 'BOK026'), -- Gifts -> The Silent Patient
('WSH015', 'BOK030'), -- Sci-Fi Classics -> Dune
('WSH016', 'BOK025'), -- Vietnamese Authors -> Chí Phèo

-- Gán các bản ghi tiếp theo (Nhiều sách/wishlist)
('WSH017', 'BOK027'), -- Self-Improvement -> Becoming
('WSH018', 'BOK029'), -- Classic Literature -> Truyện Kiều (Lặp lại để thể hiện sự phổ biến)
('WSH019', 'BOK016'), -- Horror Novels -> The Missing Heir (Mystery/Thriller)
('WSH020', 'BOK005'), -- Cooking & Recipes -> Crystal Planet (Ngẫu nhiên/giả lập)
('WSH021', 'BOK006'), -- Art & Photography -> Crystal Planet (Ngẫu nhiên/giả lập)
('WSH022', 'BOK004'), -- Travel Guides -> Starbound Imperium (Ngẫu nhiên/giả lập)
('WSH023', 'BOK027'), -- Biographies & Memoirs -> Becoming (Lặp lại)
('WSH024', 'BOK028'), -- Non-Fiction Essays -> Gone Girl (Ngẫu nhiên/giả lập)
('WSH025', 'BOK018'), -- Cybersecurity Reads -> Pragmatic Programmer (Lặp lại)
('WSH026', 'BOK002'), -- Poetry Collections -> Chamber of Secrets (Ngẫu nhiên/giả lập)
('WSH027', 'BOK019'), -- Finance & Investing -> Effective Leadership (Lặp lại)
('WSH028', 'BOK024'), -- Vietnamese History -> American Civil War (Ngẫu nhiên/giả lập)
('WSH029', 'BOK011'), -- Language Learning -> Doremon Vol.1 (Ngẫu nhiên/giả lập)
('WSH030', 'BOK012'), -- Comic Book Heroes -> Doremon Vol.2 (Ngẫu nhiên/giả lập)
('WSH031', 'BOK003'), -- Nature & Wildlife -> The Emerald City (Ngẫu nhiên/giả lập)
('WSH032', 'BOK022'); -- Architecture & Design -> Hanoi Love Story (Ngẫu nhiên/giả lập)
SELECT * FROM Book_Wishlist;


-- =====================================================================
-- 18. Review
-- =====================================================================
DROP TABLE IF EXISTS Review;

CREATE TABLE Review (
    Review_ID VARCHAR(10) PRIMARY KEY,
    Book_ID VARCHAR(10) NOT NULL,
    Buyer_ID VARCHAR(10) NOT NULL,
    Rating INT CHECK (Rating BETWEEN 1 AND 5),
    Date_created DATE DEFAULT (CURRENT_DATE),
    Review_content TEXT,
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID),
    FOREIGN KEY (Buyer_ID) REFERENCES Buyer(User_ID)
);
DELIMITER //
CREATE TRIGGER trg_Review_ID
BEFORE INSERT ON Review
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Review' FOR UPDATE;
    SET NEW.Review_ID = format_prefix('REV', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Review';
END //
DELIMITER ;


INSERT INTO Review (Book_ID, Buyer_ID, Rating, Review_content, Date_created) VALUES
('BOK001', 'USR009', 5, 'Amazing world-building, a true classic!', '2024-01-12'),
('BOK009', 'USR009', 4, 'Very sweet and emotional journey.', '2024-01-12'),
('BOK011', 'USR010', 5, 'Loved the space exploration and complex plot.', '2024-01-14'),
('BOK018', 'USR010', 5, 'Great cybersecurity intro, highly recommended for beginners.', '2024-01-14'),
('BOK021', 'USR011', 4, 'Fun manga, great art and storyline.', '2024-01-17'),
('BOK003', 'USR012', 5, 'Fantastic ending, highly satisfying mystery.', '2024-01-20'),
('BOK016', 'USR013', 5, 'Excellent historical detail and strong characters.', '2024-02-19'),
('BOK014', 'USR016', 5, 'My kids loved it, very engaging illustrations!', '2024-03-21'),
('BOK002', 'USR001', 4, 'A solid sequel, kept the magic alive.', '2024-03-25'),
('BOK017', 'USR002', 5, 'Crucial reading for any aspiring programmer (Uncle Bob is the best!).', '2024-04-01'),
('BOK022', 'USR003', 3, 'A bit slow at the start, but the romance was sweet.', '2024-04-05'),
('BOK029', 'USR004', 5, 'Kiệt tác văn học Việt Nam, nên đọc.', '2024-04-10'),
('BOK007', 'USR005', 5, 'Classic detective work, every chapter is a puzzle.', '2024-04-15'),
('BOK028', 'USR006', 4, 'Gripping thriller, couldn''t put it down.', '2024-04-20'),
('BOK031', 'USR007', 5, 'A mesmerizing novel, highly philosophical.', '2024-04-25'),
('BOK004', 'USR008', 4, 'The third book was the best in the series!', '2024-05-01'),
('BOK005', 'USR017', 5, 'Fast-paced action, perfect space opera!', '2024-05-05'),
('BOK019', 'USR018', 4, 'Great book on leadership principles.', '2024-05-10'),
('BOK020', 'USR019', 3, 'Good historical overview, a bit dense.', '2024-05-15'),
('BOK023', 'USR020', 5, 'Excellent historical insight, highly detailed.', '2024-05-20'),
('BOK013', 'USR021', 5, 'My favorite children''s book of all time.', '2024-06-01'),
('BOK012', 'USR022', 4, 'Manga is fun, but the plot is repetitive sometimes.', '2024-06-05'),
('BOK024', 'USR023', 5, 'Tác phẩm phản ánh sâu sắc đời sống nông thôn.', '2024-06-10'),
('BOK025', 'USR024', 4, 'Very moving autobiography, inspiring.', '2024-06-15'),
('BOK032', 'USR025', 5, 'Perfect book to read to my kids before bed.', '2024-07-01'),
('BOK015', 'USR026', 4, 'Well-written mystery, though I guessed the killer early.', '2024-07-05'),
('BOK008', 'USR027', 5, 'Timeless classic, must-read for everyone.', '2024-07-10'),
('BOK010', 'USR028', 5, 'Intriguing plot twists and strong female leads.', '2024-07-15'),
('BOK026', 'USR029', 4, 'Good psychological depth, a bit dark.', '2024-07-20'),
('BOK030', 'USR030', 5, 'A truly immersive sci-fi world.', '2024-07-25'),
('BOK006', 'USR031', 4, 'The second volume expanded the universe well.', '2024-07-30'),
('BOK014', 'USR032', 5, 'I bought this for my niece, and she loves it!', '2024-08-05');
SELECT * FROM Review;

-- =====================================================================
-- 19. `Order`
-- =====================================================================
DROP TABLE IF EXISTS `Order`;
CREATE TABLE `Order` (
    Order_ID VARCHAR(10) PRIMARY KEY,
    Buyer_ID VARCHAR(10) NOT NULL,
    Order_date DATETIME DEFAULT NOW(),
    Status ENUM('pending','confirmed','canceled','delivered') DEFAULT 'pending',
    FOREIGN KEY (Buyer_ID) REFERENCES Buyer(User_ID)
);

DELIMITER //
CREATE TRIGGER trg_Order_ID
BEFORE INSERT ON `Order`
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Order' FOR UPDATE;
    SET NEW.Order_ID = format_prefix('ORD', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Order';
END //
DELIMITER ;

INSERT INTO `Order` (Buyer_ID, Order_date, Status) VALUES
('USR001', '2024-03-10', 'delivered'),
('USR002', '2024-04-05', 'delivered'),
('USR003', '2024-05-20', 'confirmed'), 
('USR004', '2024-06-15', 'delivered'),
('USR005', '2024-07-01', 'confirmed'),
('USR006', '2024-07-10', 'delivered'),
('USR007', '2024-08-01', 'canceled'),
('USR008', '2024-08-25', 'delivered'),
('USR009', '2024-09-05', 'delivered'),
('USR010', '2024-09-15', 'confirmed'),
('USR011', '2024-10-01', 'delivered'),
('USR012', '2024-10-10', 'delivered'),
('USR013', '2024-11-05', 'confirmed'),
('USR014', '2024-11-15', 'canceled'),
('USR015', '2024-12-01', 'delivered'),
('USR016', '2024-12-10', 'confirmed'),
('USR017', '2025-01-01', 'delivered'),
('USR018', '2025-01-15', 'confirmed'),
('USR019', '2025-02-01', 'delivered'),
('USR020', '2025-02-14', 'confirmed'),
('USR021', '2025-03-01', 'delivered'),
('USR022', '2025-03-10', 'canceled'),
('USR023', '2025-04-05', 'delivered'),
('USR024', '2025-04-15', 'confirmed'),
('USR025', '2025-05-01', 'delivered'),
('USR026', '2025-05-10', 'confirmed'),
('USR027', '2025-05-25', 'delivered'),
('USR028', '2025-06-01', 'confirmed'),
('USR029', '2025-06-15', 'delivered'),
('USR030', '2025-07-01', 'delivered'),
('USR031', '2025-07-15', 'confirmed'),
('USR032', '2025-08-01', 'delivered');
SELECT * FROM `Order`;


-- =====================================================================
-- 20. Order_Detail
-- =====================================================================
CREATE TABLE Order_Detail (
    Order_detail_ID VARCHAR(10) PRIMARY KEY,
    Book_ID VARCHAR(10),
    Order_ID VARCHAR(10),
    Quantity INT CHECK (Quantity > 0),
    Price DECIMAL(10,2) CHECK (Price >= 0),
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID),
    FOREIGN KEY (Order_ID) REFERENCES `Order`(Order_ID)
);

-- Trigger sinh mã Order_detail_ID tự động
DELIMITER //
CREATE TRIGGER trg_OrderDetail_ID
BEFORE INSERT ON Order_Detail
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Order_Detail' FOR UPDATE;
    SET NEW.Order_detail_ID = format_prefix('ODT', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Order_Detail';
END //
DELIMITER ;
INSERT INTO Order_Detail (Book_ID, Order_ID, Quantity, Price) VALUES
('BOK001', 'ORD001', 2, 150000.00), -- HP 1 (2 copies)
('BOK002', 'ORD002', 1, 165000.00), -- HP 2
('BOK003', 'ORD003', 1, 250000.00), -- Eldoria Saga
('BOK004', 'ORD004', 3, 180000.00), -- Starbound 1 (3 copies)
('BOK005', 'ORD005', 1, 175000.00), -- Starbound 2
('BOK006', 'ORD006', 1, 190000.00), -- Crystal Planet
('BOK007', 'ORD007', 1, 120000.00), -- Sherlock Holmes
('BOK008', 'ORD008', 2, 110000.00), -- A Study in Scarlet (2 copies)
('BOK009', 'ORD009', 1, 150000.00), -- Inspector Rowan 1
('BOK010', 'ORD010', 1, 155000.00), -- Inspector Rowan 2
('BOK011', 'ORD011', 5, 45000.00),  -- Doremon Vol.1 (5 copies)
('BOK012', 'ORD012', 4, 45000.00),  -- Doremon Vol.2 (4 copies)
('BOK013', 'ORD013', 1, 85000.00),  -- Little Explorers
('BOK014', 'ORD014', 1, 75000.00),  -- Samurai Chronicles
('BOK015', 'ORD015', 1, 220000.00), -- Clean Code
('BOK016', 'ORD016', 1, 280000.00), -- Pragmatic Programmer
('BOK017', 'ORD017', 1, 195000.00), -- Effective Leadership
('BOK018', 'ORD018', 2, 210000.00), -- Mastering Python (2 copies)
('BOK019', 'ORD019', 1, 130000.00), -- Hanoi Love Story
('BOK020', 'ORD020', 1, 160000.00), -- Shattered Skies
('BOK021', 'ORD021', 1, 140000.00), -- Whispers of the Past
('BOK022', 'ORD022', 1, 145000.00), -- Eternal Promise
('BOK023', 'ORD023', 3, 100000.00), -- Truyện Kiều (3 copies)
('BOK024', 'ORD024', 1, 200000.00), -- French Revolution
('BOK025', 'ORD025', 1, 210000.00), -- American Civil War
('BOK026', 'ORD026', 2, 75000.00),  -- Chí Phèo (2 copies)
('BOK027', 'ORD027', 1, 230000.00), -- Becoming
('BOK028', 'ORD028', 1, 150000.00), -- The Silent Patient
('BOK029', 'ORD029', 1, 170000.00), -- Gone Girl
('BOK030', 'ORD030', 1, 165000.00), -- Where the Crawdads Sing
('BOK031', 'ORD031', 1, 185000.00), -- Dragon Tattoo
('BOK032', 'ORD032', 1, 220000.00); -- Dune
SELECT * FROM Order_Detail;

-- =====================================================================
-- 21. Coupon
-- =====================================================================
DROP TABLE IF EXISTS Coupon;
CREATE TABLE Coupon (
    Coupon_ID VARCHAR(10) PRIMARY KEY,
    Code VARCHAR(20) UNIQUE NOT NULL,
    Discount_type ENUM('percent','amount'),
    Discount_value DECIMAL(10,2),
    Min_order_value DECIMAL(10,2) DEFAULT 0,
    Valid_from DATE,
    Valid_to DATE,
    Status ENUM('active','expired','disabled') DEFAULT 'active'
);

DELIMITER //
CREATE TRIGGER trg_Coupon_ID
BEFORE INSERT ON Coupon
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Coupon' FOR UPDATE;
    SET NEW.Coupon_ID = format_prefix('COU', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Coupon';
END //
DELIMITER ;

INSERT INTO Coupon (Code, Discount_type, Discount_value, Min_order_value, Valid_from, Valid_to, Status)
VALUES
('NEWYEAR25', 'percent', 25, 100000, '2025-01-01', '2025-03-01', 'active'),
('FREESHIP', 'amount', 30000, 50000, '2025-02-01', '2025-05-01', 'active'),
('SPRING10', 'percent', 10, 80000, '2025-03-01', '2025-04-01', 'active'),
('SUMMER50', 'amount', 50000, 100000, '2025-05-01', '2025-07-01', 'disabled'),
('TECHBOOK15', 'percent', 15, 150000, '2025-04-10', '2025-05-10', 'active'),
('MYSTERY20', 'percent', 20, 120000, '2025-06-01', '2025-07-31', 'active'),
('LITERARY5', 'percent', 5, 50000, '2025-01-01', '2025-12-31', 'active'), -- Mức chiết khấu nhỏ, thời hạn dài
('STUDENT35', 'percent', 35, 200000, '2025-08-01', '2026-02-01', 'active'),
('WEEKEND10K', 'amount', 10000, 75000, '2025-11-01', '2025-11-30', 'active'),
('VNLIT30', 'amount', 30000, 150000, '2025-09-01', '2025-10-15', 'active'),
('EBOOK40K', 'amount', 40000, 80000, '2025-05-20', '2025-06-20', 'active'),
('XMAS75', 'amount', 75000, 300000, '2025-12-15', '2025-12-25', 'active'),
('SALE25P', 'percent', 25, 100000, '2025-07-15', '2025-08-15', 'active'),
('BIGSPEND', 'percent', 40, 500000, '2025-04-01', '2025-09-30', 'active'), -- Chiết khấu lớn, yêu cầu đơn hàng cao
('WELCOME15', 'percent', 15, 50000, '2025-01-01', '2025-12-31', 'active'), -- Dành cho khách hàng mới
('BOOKFAIR', 'amount', 25000, 120000, '2025-10-01', '2025-10-10', 'active'),
('MAYDAY', 'percent', 15, 100000, '2025-04-28', '2025-05-03', 'disabled'), -- Đã hết hạn/qua sự kiện
('CLEANUP', 'percent', 50, 250000, '2024-11-01', '2024-12-31', 'disabled'), -- Đã hết hạn
('FALL20', 'percent', 20, 100000, '2025-09-01', '2025-11-01', 'active'),
('FREE50K', 'amount', 50000, 200000, '2025-08-10', '2025-09-10', 'active'),
('APRILFOOLS', 'percent', 5, 20000, '2025-04-01', '2025-04-02', 'disabled'),
('WEEKLYDEAL', 'percent', 12, 90000, '2025-11-17', '2025-11-24', 'active'),
('MONTHLY10', 'percent', 10, 100000, '2025-10-01', '2025-10-31', 'disabled'),
('BIGSALE100', 'amount', 100000, 400000, '2025-11-25', '2025-11-28', 'active'),
('CODING25', 'percent', 25, 180000, '2025-03-01', '2025-06-01', 'active'),
('HISTORY15', 'percent', 15, 110000, '2025-04-01', '2025-07-01', 'active'),
('MANGA20', 'percent', 20, 70000, '2025-05-01', '2025-08-01', 'active'),
('LASTCHANCE', 'percent', 10, 50000, '2024-12-25', '2024-12-31', 'disabled'),
('SMALLORDER', 'amount', 5000, 30000, '2025-01-01', '2025-12-31', 'active'),
('FREE100K', 'amount', 100000, 500000, '2025-07-01', '2025-12-01', 'active'),
('VIP30', 'percent', 30, 0, '2025-01-01', '2026-01-01', 'active');
SELECT * FROM Coupon;

-- =====================================================================
-- 22. Order_Coupon
-- =====================================================================
DROP TABLE IF EXISTS Order_Coupon;
CREATE TABLE Order_Coupon (
    Order_ID VARCHAR(10),
    Coupon_ID VARCHAR(10),
    PRIMARY KEY (Order_ID, Coupon_ID),
    FOREIGN KEY (Order_ID) REFERENCES `Order`(Order_ID),
    FOREIGN KEY (Coupon_ID) REFERENCES Coupon(Coupon_ID)
);

INSERT INTO Order_Coupon (Order_ID, Coupon_ID)
VALUES
('ORD002', (SELECT Coupon_ID FROM Coupon WHERE Code = 'FREESHIP')),     -- COU002
('ORD004', (SELECT Coupon_ID FROM Coupon WHERE Code = 'NEWYEAR25')),    -- COU001
('ORD006', (SELECT Coupon_ID FROM Coupon WHERE Code = 'SPRING10')),     -- COU003
('ORD008', (SELECT Coupon_ID FROM Coupon WHERE Code = 'TECHBOOK15')),   -- COU005 (Giả định COU005 là TECHBOOK15)
('ORD010', (SELECT Coupon_ID FROM Coupon WHERE Code = 'MYSTERY20')),    -- COU006
('ORD012', (SELECT Coupon_ID FROM Coupon WHERE Code = 'LITERARY5')),    -- COU007
('ORD014', (SELECT Coupon_ID FROM Coupon WHERE Code = 'STUDENT35')),    -- COU008
('ORD016', (SELECT Coupon_ID FROM Coupon WHERE Code = 'WEEKEND10K')),   -- COU009
('ORD018', (SELECT Coupon_ID FROM Coupon WHERE Code = 'VNLIT30')),      -- COU010
('ORD020', (SELECT Coupon_ID FROM Coupon WHERE Code = 'EBOOK40K')),     -- COU011
('ORD022', (SELECT Coupon_ID FROM Coupon WHERE Code = 'SALE25P')),      -- COU013
('ORD024', (SELECT Coupon_ID FROM Coupon WHERE Code = 'WELCOME15')),    -- COU015
('ORD026', (SELECT Coupon_ID FROM Coupon WHERE Code = 'BOOKFAIR')),     -- COU016
('ORD028', (SELECT Coupon_ID FROM Coupon WHERE Code = 'CODING25')),     -- COU025
('ORD030', (SELECT Coupon_ID FROM Coupon WHERE Code = 'MANGA20')),      -- COU027
('ORD032', (SELECT Coupon_ID FROM Coupon WHERE Code = 'VIP30'));        -- COU032
SELECT * FROM Order_Coupon;

-- =====================================================================
-- 23. Shipping
-- =====================================================================
DROP TABLE IF EXISTS Shipping;
CREATE TABLE Shipping (
    Shipping_ID VARCHAR(10) PRIMARY KEY,
    Address VARCHAR(200),
    Delivery_date DATE,
    Logistic_partner VARCHAR(100),
    Tracking_num VARCHAR(50),
    Ship_Status ENUM('pending','shipping','delivered') DEFAULT 'pending'
);

DELIMITER //
CREATE TRIGGER trg_Shipping_ID
BEFORE INSERT ON Shipping
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Shipping' FOR UPDATE;
    SET NEW.Shipping_ID = format_prefix('SHP', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Shipping';
END //
DELIMITER ;

INSERT INTO Shipping (Address, Delivery_date, Logistic_partner, Tracking_num, Ship_Status)
VALUES
('12 Maple St, Hanoi, Vietnam', '2024-03-15', 'Giao Hang Nhanh', 'GHN001ABC', 'delivered'),
('45 Ocean Rd, HCMC, Vietnam', '2024-04-10', 'Viettel Post', 'VTP002DEF', 'delivered'),
('88 Sunrise Ave, Da Nang, Vietnam', '2024-05-25', 'J&T Express', 'JNT003GHI', 'shipping'),
('22 King St, Hanoi, Vietnam', '2024-06-20', 'Giao Hang Tiet Kiem', 'GHTK004JKL', 'delivered'),
('101 River Rd, HCMC, Vietnam', '2024-07-06', 'FedEx', 'FDX005MNO', 'shipping'),
('77 Lotus Rd, Hue, Vietnam', '2024-07-15', 'Viettel Post', 'VTP006PQR', 'delivered'),
('19 Pine St, Hanoi, Vietnam', NULL, 'Giao Hang Nhanh', 'GHN007STU', 'pending'), 
('55 Orchid St, HCMC, Vietnam', '2024-08-30', 'J&T Express', 'JNT008VWX', 'delivered'),
('88 Peach St, Hanoi, Vietnam', '2024-09-10', 'Giao Hang Tiet Kiem', 'GHTK009YZA', 'delivered'),
('39 Forest Ave, HCMC, Vietnam', '2024-09-20', 'Ninja Van', 'NVN010BCD', 'shipping'),
('12 Riverbank, Da Nang, Vietnam', '2024-10-06', 'Viettel Post', 'VTP011EFG', 'delivered'),
('77 Valley Rd, Hue, Vietnam', '2024-10-15', 'Giao Hang Nhanh', 'GHN012HIJ', 'delivered'),
('55 Hilltop Rd, Hanoi, Vietnam', '2024-11-10', 'J&T Express', 'JNT013KLM', 'shipping'),
('24 Blossom Ln, HCMC, Vietnam', NULL, 'FedEx', 'FDX014NOP', 'pending'),
('99 Lake Rd, Hanoi, Vietnam', '2024-12-06', 'Giao Hang Tiet Kiem', 'GHTK015QRS', 'delivered'),
('12 Jasmine St, Da Nang, Vietnam', '2024-12-15', 'Viettel Post', 'VTP016TUV', 'shipping'),
('3 Sunset Blvd, Hanoi, Vietnam', '2025-01-06', 'Giao Hang Nhanh', 'GHN017WXY', 'delivered'),
('7 Oceanview, HCMC, Vietnam', '2025-01-20', 'J&T Express', 'JNT018ZAB', 'shipping'),
('21 Hill Rd, Da Nang, Vietnam', '2025-02-06', 'Giao Hang Tiet Kiem', 'GHTK019CDE', 'delivered'),
('5 Green St, Hue, Vietnam', '2025-02-19', 'Viettel Post', 'VTP020FGH', 'shipping'),
('14 Garden St, Hanoi, Vietnam', '2025-03-06', 'Giao Hang Nhanh', 'GHN021IJK', 'delivered'),
('81 River View, HCMC, Vietnam', NULL, 'J&T Express', 'JNT022LMN', 'pending'), 
('2 Pine Lane, Da Nang, Vietnam', '2025-04-10', 'Giao Hang Tiet Kiem', 'GHTK023OPQ', 'delivered'),
('66 Lotus Ave, Hue, Vietnam', '2025-04-20', 'FedEx', 'FDX024RST', 'shipping'),
('10 Blossom Rd, Bien Hoa, Vietnam', '2025-05-06', 'Viettel Post', 'VTP025UVW', 'delivered'),
('55 Moon St, Can Tho, Vietnam', '2025-05-15', 'Giao Hang Nhanh', 'GHN026XYZ', 'shipping'),
('78 Sunny Ave, Vung Tau, Vietnam', '2025-05-30', 'J&T Express', 'JNT027ABC', 'delivered'),
('29 Cloud Rd, Ha Long, Vietnam', '2025-06-06', 'Giao Hang Tiet Kiem', 'GHTK028DEF', 'shipping'),
('11 Star Ln, Hai Phong, Vietnam', '2025-06-20', 'Viettel Post', 'VTP029GHI', 'delivered'),
('95 Green St, Nha Trang, Vietnam', '2025-07-06', 'Giao Hang Nhanh', 'GHN030JKL', 'delivered'),
('18 Ocean Blvd, Quy Nhon, Vietnam', '2025-07-20', 'J&T Express', 'JNT031MNO', 'shipping'),
('40 Sunset Dr, Da Lat, Vietnam', '2025-08-06', 'Giao Hang Tiet Kiem', 'GHTK032PQR', 'delivered');
SELECT * FROM Shipping;

-- =====================================================================
-- 24. Order_Shipping
-- =====================================================================
DROP TABLE IF EXISTS Order_Shipping;
CREATE TABLE Order_Shipping (
    Order_ID VARCHAR(10),
    Shipping_ID VARCHAR(10),
    PRIMARY KEY (Order_ID, Shipping_ID),
    FOREIGN KEY (Order_ID) REFERENCES `Order`(Order_ID),
    FOREIGN KEY (Shipping_ID) REFERENCES Shipping(Shipping_ID)
);

INSERT INTO Order_Shipping (Order_ID, Shipping_ID) VALUES
('ORD001', 'SHP001'),
('ORD002', 'SHP002'),
('ORD003', 'SHP003'),
('ORD004', 'SHP004'),
('ORD005', 'SHP005'),
('ORD006', 'SHP006'),
('ORD007', 'SHP007'),
('ORD008', 'SHP008'),
('ORD009', 'SHP009'),
('ORD010', 'SHP010'),
('ORD011', 'SHP011'),
('ORD012', 'SHP012'),
('ORD013', 'SHP013'),
('ORD014', 'SHP014'),
('ORD015', 'SHP015'),
('ORD016', 'SHP016'),
('ORD017', 'SHP017'),
('ORD018', 'SHP018'),
('ORD019', 'SHP019'),
('ORD020', 'SHP020'),
('ORD021', 'SHP021'),
('ORD022', 'SHP022'),
('ORD023', 'SHP023'),
('ORD024', 'SHP024'),
('ORD025', 'SHP025'),
('ORD026', 'SHP026'),
('ORD027', 'SHP027'),
('ORD028', 'SHP028'),
('ORD029', 'SHP029'),
('ORD030', 'SHP030'),
('ORD031', 'SHP031'),
('ORD032', 'SHP032');
SELECT * FROM Order_Shipping;

-- =====================================================================
-- 25. Payment
-- =====================================================================
DROP TABLE IF EXISTS Payment;
CREATE TABLE Payment (
    Payment_ID VARCHAR(10) PRIMARY KEY,
    Payment_method VARCHAR(50) NOT NULL,
    Amount DECIMAL(12,2) CHECK (Amount >= 0),
    Pay_Status ENUM('pending','success','failed') DEFAULT 'pending',
    Date DATETIME DEFAULT NOW()
);

DELIMITER //
CREATE TRIGGER trg_Payment_ID
BEFORE INSERT ON Payment
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Payment' FOR UPDATE;
    SET NEW.Payment_ID = format_prefix('PAY', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Payment';
END //
DELIMITER ;

INSERT INTO Payment (Payment_method, Amount, Pay_Status, Date) VALUES
('E-Wallet', 300000.00, 'success', '2024-03-10 10:00:00'),
('COD', 165000.00, 'success', '2024-04-05 11:00:00'),
('Bank', 250000.00, 'pending', '2024-05-20 09:30:00'),
('Credit Card', 540000.00, 'success', '2024-06-15 08:45:00'),
('E-Wallet', 175000.00, 'success', '2024-07-01 12:30:00'),
('COD', 190000.00, 'success', '2024-07-10 14:00:00'),
('Bank', 120000.00, 'failed', '2024-08-01 15:30:00'),
('Bank', 220000.00, 'success', '2024-08-25 10:00:00'),
('E-Wallet', 150000.00, 'success', '2024-09-05 11:30:00'),
('COD', 155000.00, 'pending', '2024-09-15 13:00:00'),
('Bank', 225000.00, 'success', '2024-10-01 09:00:00'),
('Credit Card', 180000.00, 'success', '2024-10-10 14:45:00'),
('E-Wallet', 85000.00, 'success', '2024-11-05 11:15:00'),
('COD', 75000.00, 'failed', '2024-11-15 12:00:00'),
('Bank', 220000.00, 'success', '2024-12-01 10:30:00'),
('E-Wallet', 280000.00, 'pending', '2024-12-10 14:00:00'),
('Bank', 195000.00, 'success', '2025-01-01 09:45:00'),
('Credit Card', 420000.00, 'success', '2025-01-15 11:30:00'),
('E-Wallet', 130000.00, 'success', '2025-02-01 13:00:00'),
('COD', 160000.00, 'pending', '2025-02-14 14:30:00'),
('Bank', 140000.00, 'success', '2025-03-01 10:00:00'),
('COD', 145000.00, 'failed', '2025-03-10 11:45:00'),
('E-Wallet', 300000.00, 'success', '2025-04-05 12:00:00'),
('Bank', 200000.00, 'success', '2025-04-15 13:30:00'),
('Credit Card', 210000.00, 'success', '2025-05-01 10:15:00'),
('E-Wallet', 150000.00, 'pending', '2025-05-10 14:00:00'),
('COD', 230000.00, 'success', '2025-05-25 09:30:00'),
('Bank', 150000.00, 'success', '2025-06-01 11:00:00'),
('E-Wallet', 170000.00, 'success', '2025-06-15 12:45:00'),
('COD', 165000.00, 'success', '2025-07-01 14:00:00'),
('Bank', 185000.00, 'pending', '2025-07-15 10:30:00'),
('Credit Card', 220000.00, 'success', '2025-08-01 12:00:00');
SELECT * FROM Payment;

-- =====================================================================
-- 26. Order_Payment
-- =====================================================================
DROP TABLE IF EXISTS Order_Payment;
CREATE TABLE Order_Payment (
    Order_ID VARCHAR(10),
    Payment_ID VARCHAR(10),
    PRIMARY KEY (Order_ID, Payment_ID),
    FOREIGN KEY (Order_ID) REFERENCES `Order`(Order_ID),
    FOREIGN KEY (Payment_ID) REFERENCES Payment(Payment_ID)
);

INSERT INTO Order_Payment (Order_ID, Payment_ID)
SELECT O.Order_ID, P.Payment_ID
FROM `Order` O
JOIN Payment P 
    ON SUBSTRING(O.Order_ID, 4) = SUBSTRING(P.Payment_ID, 4);

SELECT * FROM Order_Payment;

-- =====================================================================
-- 27. Search_History
-- =====================================================================
DROP TABLE IF EXISTS Search_History;
CREATE TABLE Search_History (
    Search_ID VARCHAR(10) PRIMARY KEY,
    Buyer_ID VARCHAR(10) NOT NULL,
    Search_query VARCHAR(255) NOT NULL,
    Search_date DATETIME DEFAULT NOW(),
    Result_count INT DEFAULT 0 CHECK (Result_count >= 0),
    FOREIGN KEY (Buyer_ID) REFERENCES Buyer(User_ID)
);

DELIMITER //
CREATE TRIGGER trg_Search_ID
BEFORE INSERT ON Search_History
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Search_History' FOR UPDATE;
    SET NEW.Search_ID = format_prefix('SCH', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Search_History';
END //
DELIMITER ;

INSERT INTO Search_History (Buyer_ID, Search_query, Result_count) VALUES
('USR001', 'Fantasy novels J.K.', 5),
('USR002', 'Lập trình Clean Code', 3),
('USR003', 'Truyện Kiều bản đẹp', 1),
('USR004', 'Sherlock Holmes giá rẻ', 4),
('USR005', 'Sách thiếu nhi Doremon', 10),
('USR006', 'Dystopian adventure YA', 2),
('USR007', 'Leadership fundamentals', 3),
('USR008', 'Manga Samurai Chronicles', 5),
('USR009', 'World history WWII', 6),
('USR010', 'Romantic comedy novels', 8),
('USR011', 'Crime thrillers best', 4),
('USR012', 'Sci-Fi space opera', 6),
('USR013', 'Biographies famous people', 1),
('USR014', 'Vietnamese Classics', 7),
('USR015', 'Networking security', 5),
('USR016', 'Detective mystery series', 3),
('USR017', 'Self-help productivity', 7),
('USR018', 'Classic English literature', 5),
('USR019', 'Horror stories Stephen', 4),
('USR020', 'Cooking recipe books', 8),
('USR021', 'Art history books', 6),
('USR022', 'Travel guide Europe', 5),
('USR023', 'Memoirs political figures', 2),
('USR024', 'Philosophical essays', 3),
('USR025', 'Cybersecurity coding', 4),
('USR026', 'Poetry modern', 6),
('USR027', 'Personal finance guide', 7),
('USR028', 'History of Vietnam war', 3),
('USR029', 'Learning Japanese book', 5),
('USR030', 'Marvel graphic novel', 4),
('USR031', 'Nature wildlife photography', 5),
('USR032', 'Architecture modern design', 3);
SELECT * FROM Search_History;

-- =====================================================================
-- 28. Browsing_History
-- =====================================================================
DROP TABLE IF EXISTS Browsing_History;
CREATE TABLE Browsing_History (
    Browsing_ID VARCHAR(10) PRIMARY KEY,
    Buyer_ID VARCHAR(10) NOT NULL,
    Book_ID VARCHAR(10) NOT NULL,
    View_date DATETIME DEFAULT NOW(),
    FOREIGN KEY (Buyer_ID) REFERENCES Buyer(User_ID),
    FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID)
);

DELIMITER //
CREATE TRIGGER trg_Browsing_ID
BEFORE INSERT ON Browsing_History
FOR EACH ROW
BEGIN
    DECLARE seq INT;
    SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Browsing_History' FOR UPDATE;
    SET NEW.Browsing_ID = format_prefix('BRW', seq);
    UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Browsing_History';
END //
DELIMITER ;
INSERT INTO Browsing_History (Buyer_ID, Book_ID, View_date) VALUES
('USR001', 'BOK001', NOW()), -- Harry Potter
('USR002', 'BOK017', NOW()), -- Effective Leadership
('USR003', 'BOK023', NOW()), -- Truyện Kiều
('USR004', 'BOK007', NOW()), -- Sherlock Holmes
('USR005', 'BOK011', NOW()), -- Doremon Vol.1
('USR006', 'BOK020', NOW()), -- Shattered Skies
('USR007', 'BOK019', NOW()), -- Hanoi Love Story
('USR008', 'BOK014', NOW()), -- Samurai Chronicles
('USR009', 'BOK024', NOW()), -- French Revolution
('USR010', 'BOK022', NOW()), -- Eternal Promise
('USR011', 'BOK028', NOW()), -- Silent Patient
('USR012', 'BOK004', NOW()), -- Starbound Imperium
('USR013', 'BOK027', NOW()), -- Becoming
('USR014', 'BOK026', NOW()), -- Chí Phèo
('USR015', 'BOK018', NOW()), -- Mastering Python
('USR016', 'BOK010', NOW()), -- Inspector Rowan 2
('USR017', 'BOK029', NOW()), -- Gone Girl
('USR018', 'BOK030', NOW()), -- Where the Crawdads Sing
('USR019', 'BOK031', NOW()), -- Dragon Tattoo
('USR020', 'BOK032', NOW()), -- Dune
('USR021', 'BOK015', NOW()), -- Clean Code
('USR022', 'BOK016', NOW()), -- Pragmatic Programmer
('USR023', 'BOK025', NOW()), -- American Civil War
('USR024', 'BOK005', NOW()), -- The Galactic Frontier
('USR025', 'BOK017', NOW()), -- Effective Leadership
('USR026', 'BOK003', NOW()), -- The Emerald City
('USR027', 'BOK002', NOW()), -- Chamber of Secrets
('USR028', 'BOK008', NOW()), -- A Study in Scarlet
('USR029', 'BOK013', NOW()), -- Little Explorers
('USR030', 'BOK012', NOW()), -- Doremon Vol.2
('USR031', 'BOK006', NOW()), -- Crystal Planet
('USR032', 'BOK009', NOW()); -- Inspector Rowan 1
SELECT * FROM Browsing_History;

SET SQL_SAFE_UPDATES = 0;

UPDATE User
SET Encrypted_password = '$2b$10$NkEq/8USPjqtcoMy1yI5jOjtJTGY2QvNeBSfrr8W395BmLxlha71.'
WHERE User_ID IS NOT NULL;

SET SQL_SAFE_UPDATES = 1;
SET FOREIGN_KEY_CHECKS = 1;

-- Hàm tạo Function và Proce







-- =====================================================================
-- Stored Procedure ( GetOneBook )
-- =====================================================================
DELIMITER $$

DROP PROCEDURE IF EXISTS sp_GetBookDetail$$

CREATE PROCEDURE sp_GetBookDetail(
    IN p_book_id VARCHAR(50)  -- Đổi từ INT sang VARCHAR
)
BEGIN
    SELECT
        B.*, -- Lấy tất cả cột cơ bản của Book
        -- Thông tin Publisher
        P.Name AS Publisher_Name,
        P.Address AS Publisher_Address,
        P.Email AS Publisher_Email,
        -- Thông tin Collection
        C.Name AS Collection_Name,
        C.Description AS Collection_Description,
        C.Total_volumes AS Collection_Total_Volumes,
        -- Danh sách Tác giả (dùng GROUP_CONCAT)
        GROUP_CONCAT(CONCAT(A.First_name, ' ', A.Last_name) SEPARATOR ' | ') AS Authors_List
    FROM Book B
    LEFT JOIN Publisher P ON B.PID = P.Publisher_ID
    LEFT JOIN Collection C ON B.CID = C.Collection_ID
    -- Nối M:N cho Tác giả
    LEFT JOIN Book_Author BA ON B.Book_ID = BA.Book_ID
    LEFT JOIN Author A ON BA.Author_ID = A.Author_ID
    WHERE B.Book_ID = p_book_id
    GROUP BY B.Book_ID, P.Publisher_ID, C.Collection_ID;
END$$

DELIMITER ;



-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Lấy wishlist mặc định của buyer
DELIMITER $$
DROP FUNCTION IF EXISTS get_default_wishlist$$
CREATE FUNCTION get_default_wishlist(buyer_id VARCHAR(10))
RETURNS VARCHAR(10)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE wishlist_id VARCHAR(10);
    
    SELECT Wishlist_ID INTO wishlist_id
    FROM Wishlist
    WHERE Buyer_ID = buyer_id
    LIMIT 1;
    
    RETURN wishlist_id;
END$$
DELIMITER ;

-- Function: Kiểm tra book có trong wishlist không
DELIMITER $$
DROP FUNCTION IF EXISTS is_book_in_wishlist$$
CREATE FUNCTION is_book_in_wishlist(
    p_wishlist_id VARCHAR(10),
    p_book_id VARCHAR(10)
)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE book_exists BOOLEAN;
    
    SELECT EXISTS(
        SELECT 1 
        FROM Book_Wishlist 
        WHERE Wishlist_ID = p_wishlist_id AND Book_ID = p_book_id
    ) INTO book_exists;
    
    RETURN book_exists;
END$$
DELIMITER ;

-- Function: Đếm số sách trong wishlist
DELIMITER $$
DROP FUNCTION IF EXISTS count_books_in_wishlist$$
CREATE FUNCTION count_books_in_wishlist(p_wishlist_id VARCHAR(10))
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE book_count INT;
    
    SELECT COUNT(*) INTO book_count
    FROM Book_Wishlist
    WHERE Wishlist_ID = p_wishlist_id;
    
    RETURN book_count;
END$$
DELIMITER ;

-- ============================================
-- STORED PROCEDURES
-- ============================================

-- Procedure: Lấy tất cả wishlist + books (dùng cho getWishlist API)
DELIMITER $$
DROP PROCEDURE IF EXISTS get_user_wishlists$$
CREATE PROCEDURE get_user_wishlists(IN p_user_id VARCHAR(10))
BEGIN
    SELECT 
        W.Wishlist_ID, 
        W.Name AS Wishlist_Name,
        B.Book_ID, 
        B.Title, 
        B.Price, 
        P.Name AS Publisher_Name 
    FROM Buyer BU
    JOIN Wishlist W ON BU.User_ID = W.Buyer_ID
    LEFT JOIN Book_Wishlist BW ON W.Wishlist_ID = BW.Wishlist_ID
    LEFT JOIN Book B ON BW.Book_ID = B.Book_ID
    LEFT JOIN Publisher P ON B.PID = P.Publisher_ID
    WHERE BU.User_ID = p_user_id
    ORDER BY W.Wishlist_ID;
END$$
DELIMITER ;

-- Procedure: Thêm sách vào wishlist (dùng cho addToWishlist API)
DELIMITER $
DROP PROCEDURE IF EXISTS add_book_to_wishlist$
CREATE PROCEDURE add_book_to_wishlist(
    IN p_user_id VARCHAR(10),
    IN p_book_id VARCHAR(10),
    IN p_wishlist_id VARCHAR(10),
    OUT out_wishlist_id VARCHAR(10),
    OUT out_status VARCHAR(50),
    OUT out_message VARCHAR(255)
)
proc_label: BEGIN
    DECLARE target_wishlist_id VARCHAR(10);
    DECLARE wishlist_exists INT;
    DECLARE book_exists INT;
    DECLARE seq INT;
    
    -- Kiểm tra book có tồn tại không
    SELECT COUNT(*) INTO book_exists FROM Book WHERE Book_ID = p_book_id;
    
    IF book_exists = 0 THEN
        SET out_status = 'ERROR';
        SET out_message = 'Book ID không tồn tại.';
        SET out_wishlist_id = NULL;
        LEAVE proc_label;
    END IF;
    
    -- Nếu không truyền wishlistId → Dùng wishlist mặc định
    IF p_wishlist_id IS NULL OR p_wishlist_id = '' THEN
        SET target_wishlist_id = get_default_wishlist(p_user_id);
        
        -- Nếu chưa có wishlist → Tạo mới
        IF target_wishlist_id IS NULL THEN
            SELECT Next_Val INTO seq FROM ID_Sequence WHERE Table_Name = 'Wishlist' FOR UPDATE;
            SET target_wishlist_id = CONCAT('WIS', LPAD(seq, 3, '0'));
            UPDATE ID_Sequence SET Next_Val = seq + 1 WHERE Table_Name = 'Wishlist';
            
            INSERT INTO Wishlist (Wishlist_ID, Buyer_ID, Name, Created_date) 
            VALUES (target_wishlist_id, p_user_id, 'My Wishlist', CURRENT_DATE);
        END IF;
    ELSE
        -- Kiểm tra wishlist có thuộc về user không
        SELECT COUNT(*) INTO wishlist_exists
        FROM Wishlist
        WHERE Wishlist_ID = p_wishlist_id AND Buyer_ID = p_user_id;
        
        IF wishlist_exists = 0 THEN
            SET out_status = 'FORBIDDEN';
            SET out_message = 'Wishlist không thuộc về bạn.';
            SET out_wishlist_id = NULL;
            LEAVE proc_label;
        END IF;
        
        SET target_wishlist_id = p_wishlist_id;
    END IF;
    
    -- Kiểm tra trùng
    IF is_book_in_wishlist(target_wishlist_id, p_book_id) THEN
        SET out_status = 'EXISTS';
        SET out_message = 'Sách đã có trong Wishlist.';
        SET out_wishlist_id = target_wishlist_id;
    ELSE
        -- Thêm mới
        INSERT INTO Book_Wishlist (Wishlist_ID, Book_ID) 
        VALUES (target_wishlist_id, p_book_id);
        
        SET out_status = 'SUCCESS';
        SET out_message = 'Đã thêm sách vào Wishlist!';
        SET out_wishlist_id = target_wishlist_id;
    END IF;
END$
DELIMITER ;

-- Procedure: Xóa sách khỏi wishlist (dùng cho removeFromWishlist API)
DELIMITER $$
DROP PROCEDURE IF EXISTS remove_book_from_wishlist$$
CREATE PROCEDURE remove_book_from_wishlist(
    IN p_user_id VARCHAR(10),
    IN p_wishlist_id VARCHAR(10),
    IN p_book_id VARCHAR(10),
    OUT out_status VARCHAR(50),
    OUT out_message VARCHAR(255)
)
BEGIN
    DECLARE wishlist_exists INT;
    DECLARE rows_deleted INT;
    
    -- Kiểm tra quyền sở hữu wishlist
    SELECT COUNT(*) INTO wishlist_exists
    FROM Wishlist
    WHERE Wishlist_ID = p_wishlist_id AND Buyer_ID = p_user_id;
    
    IF wishlist_exists = 0 THEN
        SET out_status = 'FORBIDDEN';
        SET out_message = 'Wishlist không thuộc về bạn.';
    ELSE
        -- Xóa
        DELETE FROM Book_Wishlist 
        WHERE Wishlist_ID = p_wishlist_id AND Book_ID = p_book_id;
        
        SET rows_deleted = ROW_COUNT();
        
        IF rows_deleted = 0 THEN
            SET out_status = 'NOT_FOUND';
            SET out_message = 'Sách không có trong Wishlist.';
        ELSE
            SET out_status = 'SUCCESS';
            SET out_message = 'Đã xóa sách khỏi Wishlist.';
        END IF;
    END IF;
END$$
DELIMITER ;
-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Ngăn thêm sách trùng vào wishlist
DELIMITER $$
DROP TRIGGER IF EXISTS before_insert_book_wishlist$$
CREATE TRIGGER before_insert_book_wishlist
BEFORE INSERT ON Book_Wishlist
FOR EACH ROW
BEGIN
    DECLARE duplicate_count INT;
    
    SELECT COUNT(*) INTO duplicate_count
    FROM Book_Wishlist
    WHERE Wishlist_ID = NEW.Wishlist_ID AND Book_ID = NEW.Book_ID;
    
    IF duplicate_count > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Book already exists in this wishlist';
    END IF;
END$$
DELIMITER ;

-- Trigger: Log khi thêm sách vào wishlist
DELIMITER $$
DROP TRIGGER IF EXISTS after_insert_book_wishlist$$
CREATE TRIGGER after_insert_book_wishlist
AFTER INSERT ON Book_Wishlist
FOR EACH ROW
BEGIN
    -- Có thể thêm logic log vào bảng audit nếu cần
    -- INSERT INTO Wishlist_Audit_Log (Wishlist_ID, Book_ID, Action, Action_Date)
    -- VALUES (NEW.Wishlist_ID, NEW.Book_ID, 'ADD', NOW());
    
    -- Hoặc update last_modified date cho wishlist
    UPDATE Wishlist 
    SET Created_date = CURRENT_DATE 
    WHERE Wishlist_ID = NEW.Wishlist_ID;
END$$
DELIMITER ;

-- Trigger: Log khi xóa sách khỏi wishlist
DELIMITER $$
DROP TRIGGER IF EXISTS after_delete_book_wishlist$$
CREATE TRIGGER after_delete_book_wishlist
AFTER DELETE ON Book_Wishlist
FOR EACH ROW
BEGIN
    -- Có thể thêm logic log vào bảng audit nếu cần
    -- INSERT INTO Wishlist_Audit_Log (Wishlist_ID, Book_ID, Action, Action_Date)
    -- VALUES (OLD.Wishlist_ID, OLD.Book_ID, 'REMOVE', NOW());
    
    -- Update last_modified date cho wishlist
    UPDATE Wishlist 
    SET Created_date = CURRENT_DATE 
    WHERE Wishlist_ID = OLD.Wishlist_ID;
END$$
DELIMITER ;


DELIMITER //
-- Trigger 2: Thực thi quy tắc kinh doanh (BEFORE UPDATE trên Order_Detail, kiểm tra stock không âm)
CREATE TRIGGER trg_enforce_stock_rule
BEFORE UPDATE ON Order_Detail
FOR EACH ROW
BEGIN
    DECLARE current_stock INT;
    SELECT Stock_quantity INTO current_stock FROM Book WHERE Book_ID = NEW.Book_ID;
    
    IF (current_stock - (NEW.Quantity - OLD.Quantity)) < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot update: Insufficient stock quantity';
    END IF;
    
    -- Cập nhật stock nếu hợp lệ
    UPDATE Book SET Stock_quantity = current_stock - (NEW.Quantity - OLD.Quantity) WHERE Book_ID = NEW.Book_ID;
END //

DELIMITER ;

-- trigger
DELIMITER //
CREATE TRIGGER UpdateStockAfterOrderDetailInsert
AFTER INSERT ON Order_Detail
FOR EACH ROW
BEGIN
    UPDATE Book
    SET Stock_quantity = Stock_quantity - NEW.Quantity
    WHERE Book_ID = NEW.Book_ID;
END //
DELIMITER ;

-- ======================================
-- 2. Function: IsCouponValid
-- Description: Checks if a coupon is valid for a given order amount and current date.
-- Returns the discount value if valid, else 0.
-- Useful for applying discounts during checkout.
-- ======================================
DELIMITER //
CREATE FUNCTION IsCouponValid(coupon_code VARCHAR(20), order_amount DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE discount DECIMAL(10,2);
    DECLARE disc_type ENUM('percent', 'amount');
    DECLARE min_val DECIMAL(10,2);
    DECLARE valid_from DATE;
    DECLARE valid_to DATE;
    DECLARE status ENUM('active','expired','disabled');

    SELECT Discount_value, Discount_type, Min_order_value, Valid_from, Valid_to, Status
    INTO discount, disc_type, min_val, valid_from, valid_to, status
    FROM Coupon
    WHERE Code = coupon_code;

    IF status != 'active' OR CURDATE() < valid_from OR CURDATE() > valid_to OR order_amount < min_val THEN
        RETURN 0;
    END IF;

    IF disc_type = 'percent' THEN
        RETURN (order_amount * discount / 100);
    ELSE
        RETURN discount;
    END IF;
END //
DELIMITER ;

DELIMITER //

-- Function 1: Tính tổng giá trị giỏ hàng (JOIN Cart_Item + Book, SUM aggregate, WHERE với input param)
CREATE FUNCTION get_cart_total_value(buyer_id VARCHAR(10))
RETURNS DECIMAL(12,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total DECIMAL(12,2) DEFAULT 0.00;
    
    -- Validation: Kiểm tra buyer tồn tại
    IF NOT EXISTS (SELECT 1 FROM Buyer WHERE User_ID = buyer_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Buyer ID does not exist';
    END IF;
    
    -- Query với JOIN, WHERE, SUM, GROUP BY
    SELECT COALESCE(SUM(ci.Quantity * b.Price), 0) INTO total
    FROM Cart_Item ci
    JOIN Book b ON ci.Book_ID = b.Book_ID
    JOIN Buyer buy ON ci.Cart_ID = buy.Cart_ID
    WHERE buy.User_ID = buyer_id
    GROUP BY buy.User_ID;
    
    RETURN total;
END //

DELIMITER ;

DELIMITER //
CREATE FUNCTION get_avg_rating_by_category(min_reviews INT)
RETURNS DECIMAL(3,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE avg_rating DECIMAL(3,2) DEFAULT 0.00;
    
    -- Validation: Kiểm tra min_reviews > 0
    IF min_reviews <= 0 THEN
        SET min_reviews = 3;  -- Default value
    END IF;
    
    -- Query với JOIN ≥2 tables, AVG, GROUP BY, HAVING
    SELECT AVG(r.Rating) INTO avg_rating
    FROM Review r
    JOIN Book b ON r.Book_ID = b.Book_ID
    JOIN Book_Category bc ON b.Book_ID = bc.Book_ID
    JOIN Category c ON bc.Category_ID = c.Category_ID
    GROUP BY c.Category_ID
    HAVING COUNT(r.Review_ID) >= min_reviews
    ORDER BY AVG(r.Rating) DESC
    LIMIT 1;  -- Lấy category có avg cao nhất
    
    RETURN COALESCE(avg_rating, 0.00);
END //

DELIMITER ;
