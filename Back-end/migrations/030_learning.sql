-- Migration 030_learning.sql
-- Owner: Phong (PHONG-03)
-- Description: Schema và taxonomy cho metadata học tập, tiên quyết, hồ sơ học tập, lộ trình và combo đề xuất.
-- Tương thích: MySQL 8.4 (InnoDB, utf8mb4_unicode_ci), an toàn khi chạy lặp lại (idempotent).
-- Ràng buộc: Không DROP bảng cũ, không sửa BookHubVN.sql, giữ nguyên ID cũ (Book_ID, User_ID VARCHAR(10)).
-- Một file dùng cho cài mới và nâng cấp schema 030 nháp đã tồn tại.
-- Phần nâng cấp có điều kiện bên dưới cập nhật cấu trúc mà IF NOT EXISTS bỏ qua.
-- Backup và ngừng app ghi trước khi áp: DDL auto-commits; không DROP/recreate bảng.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- 1. TAXONOMY (DANH MỤC PHÂN LOẠI CỐ ĐỊNH)
-- ============================================================================

-- Bảng trình độ CEFR
CREATE TABLE IF NOT EXISTS Learning_Level (
  Level_code  VARCHAR(10)          NOT NULL PRIMARY KEY,
  Rank_order  TINYINT UNSIGNED     NOT NULL UNIQUE,
  Label_vi    VARCHAR(50)          NOT NULL,
  Description VARCHAR(255)         NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Level (Level_code, Rank_order, Label_vi, Description)
VALUES
  ('A1', 1, 'Mới bắt đầu', 'Beginner / Khởi đầu'),
  ('A2', 2, 'Sơ cấp', 'Elementary / Giao tiếp cơ bản'),
  ('B1', 3, 'Trung cấp', 'Intermediate / Tự chủ diễn đạt'),
  ('B2', 4, 'Trung cao cấp', 'Upper-Intermediate / Tự tin học thuật và công việc'),
  ('C1', 5, 'Cao cấp', 'Advanced / Thành thạo chuyên sâu')
ON DUPLICATE KEY UPDATE
  Rank_order  = VALUES(Rank_order),
  Label_vi    = VALUES(Label_vi),
  Description = VALUES(Description);

-- Bảng mục tiêu học tập
CREATE TABLE IF NOT EXISTS Learning_Goal (
  Goal_code   VARCHAR(20)  NOT NULL PRIMARY KEY,
  Label_vi    VARCHAR(50)  NOT NULL,
  Is_active   TINYINT(1)   NOT NULL DEFAULT 1,
  Description VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Goal (Goal_code, Label_vi, Is_active, Description)
VALUES
  ('GENERAL', 'Tiếng Anh tổng quát', 1, 'Củng cố nền tảng ngữ pháp, từ vựng và 4 kỹ năng'),
  ('IELTS',   'Luyện thi IELTS',    1, 'Ôn luyện học thuật theo cấu trúc bài thi IELTS'),
  ('TOEIC',   'Luyện thi TOEIC',    0, 'Tiếng Anh giao tiếp công việc và đề thi TOEIC (dành mở rộng sau)')
ON DUPLICATE KEY UPDATE
  Label_vi    = VALUES(Label_vi),
  Is_active   = VALUES(Is_active),
  Description = VALUES(Description);

-- Bảng kỹ năng
CREATE TABLE IF NOT EXISTS Learning_Skill (
  Skill_code VARCHAR(20)      NOT NULL PRIMARY KEY,
  Label_vi   VARCHAR(50)      NOT NULL,
  Sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Skill (Skill_code, Label_vi, Sort_order)
VALUES
  ('GRAMMAR',       'Ngữ pháp',       1),
  ('VOCABULARY',    'Từ vựng',        2),
  ('READING',       'Kỹ năng đọc',    3),
  ('LISTENING',     'Kỹ năng nghe',   4),
  ('WRITING',       'Kỹ năng viết',   5),
  ('SPEAKING',      'Kỹ năng nói',    6),
  ('PRONUNCIATION', 'Phát âm',        7)
ON DUPLICATE KEY UPDATE
  Label_vi   = VALUES(Label_vi),
  Sort_order = VALUES(Sort_order);

-- Bảng giai đoạn học tập
CREATE TABLE IF NOT EXISTS Learning_Stage (
  Stage_code VARCHAR(20)      NOT NULL PRIMARY KEY,
  Rank_order TINYINT UNSIGNED NOT NULL UNIQUE,
  Label_vi   VARCHAR(50)      NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Stage (Stage_code, Rank_order, Label_vi)
VALUES
  ('FOUNDATION',    1, 'Nền tảng'),
  ('CORE',          2, 'Cốt lõi / Trung cấp'),
  ('EXAM_PRACTICE', 3, 'Luyện đề và kỹ năng làm bài')
ON DUPLICATE KEY UPDATE
  Rank_order = VALUES(Rank_order),
  Label_vi   = VALUES(Label_vi);

-- Bảng vai trò của sách
CREATE TABLE IF NOT EXISTS Learning_Role (
  Role_code  VARCHAR(20)      NOT NULL PRIMARY KEY,
  Rank_order TINYINT UNSIGNED NOT NULL UNIQUE,
  Label_vi   VARCHAR(50)      NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Role (Role_code, Rank_order, Label_vi)
VALUES
  ('COURSEBOOK',     1, 'Giáo trình chính'),
  ('WORKBOOK',       2, 'Sách bài tập thực hành'),
  ('GRADED_READER',  3, 'Truyện đọc phân cấp độ'),
  ('REFERENCE',      4, 'Sách tra cứu / Tham khảo'),
  ('PRACTICE_TEST',  5, 'Bộ đề thi thử')
ON DUPLICATE KEY UPDATE
  Rank_order = VALUES(Rank_order),
  Label_vi   = VALUES(Label_vi);

-- Bảng chủ đề mở (Topic thuộc 1 Skill)
CREATE TABLE IF NOT EXISTS Learning_Topic (
  Topic_code VARCHAR(50)  NOT NULL PRIMARY KEY,
  Skill_code VARCHAR(20)  NOT NULL,
  Label_vi   VARCHAR(100) NOT NULL,
  CONSTRAINT fk_lt_skill FOREIGN KEY (Skill_code) REFERENCES Learning_Skill(Skill_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Learning_Topic (Topic_code, Skill_code, Label_vi)
VALUES
  ('BASIC_TENSES',             'GRAMMAR',       'Các thì cơ bản'),
  ('COMPLEX_SENTENCES',        'GRAMMAR',       'Câu phức và liên từ'),
  ('COLLOCATIONS_IDIOMS',      'VOCABULARY',    'Cụm từ cố định và thành ngữ'),
  ('ACADEMIC_VOCABULARY',      'VOCABULARY',    'Từ vựng học thuật'),
  ('SKIMMING_SCANNING',        'READING',       'Kỹ năng đọc lướt và đọc quét'),
  ('IELTS_WRITING_TASK1',      'WRITING',       'IELTS Writing Task 1'),
  ('IELTS_WRITING_TASK2',      'WRITING',       'IELTS Writing Task 2'),
  ('CONVERSATIONAL_LISTENING', 'LISTENING',     'Nghe hội thoại hàng ngày'),
  ('ACADEMIC_LISTENING',       'LISTENING',     'Nghe bài giảng học thuật'),
  ('INTONATION_STRESS',        'PRONUNCIATION', 'Trọng âm và ngữ điệu')
ON DUPLICATE KEY UPDATE
  Skill_code = VALUES(Skill_code),
  Label_vi   = VALUES(Label_vi);

-- ============================================================================
-- 2. METADATA HỌC TẬP CHO SÁCH (BOOK LEARNING METADATA)
-- ============================================================================

CREATE TABLE IF NOT EXISTS Book_Learning_Metadata (
  Book_ID           VARCHAR(10)  NOT NULL PRIMARY KEY,
  Level_min         VARCHAR(10)  NOT NULL,
  Level_max         VARCHAR(10)  NOT NULL,
  Stage_code        VARCHAR(20)  NOT NULL,
  Role_code         VARCHAR(20)  NOT NULL,
  Estimated_minutes INT UNSIGNED NOT NULL,
  Language_code     VARCHAR(8)   NOT NULL DEFAULT 'EN',
  Is_recommendable  TINYINT(1)   NOT NULL DEFAULT 1,
  Updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_blm_book  FOREIGN KEY (Book_ID)    REFERENCES Book(Book_ID) ON DELETE CASCADE,
  CONSTRAINT fk_blm_lmin  FOREIGN KEY (Level_min)  REFERENCES Learning_Level(Level_code),
  CONSTRAINT fk_blm_lmax  FOREIGN KEY (Level_max)  REFERENCES Learning_Level(Level_code),
  CONSTRAINT fk_blm_stage FOREIGN KEY (Stage_code) REFERENCES Learning_Stage(Stage_code),
  CONSTRAINT fk_blm_role  FOREIGN KEY (Role_code)  REFERENCES Learning_Role(Role_code),
  CONSTRAINT chk_blm_minutes CHECK (Estimated_minutes > 0),
  CONSTRAINT chk_blm_lang    CHECK (Language_code IN ('EN', 'EN_VI'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quan hệ sách - mục tiêu
CREATE TABLE IF NOT EXISTS Book_Learning_Goal (
  Book_ID   VARCHAR(10) NOT NULL,
  Goal_code VARCHAR(20) NOT NULL,
  PRIMARY KEY (Book_ID, Goal_code),
  CONSTRAINT fk_blg_book FOREIGN KEY (Book_ID)   REFERENCES Book_Learning_Metadata(Book_ID) ON DELETE CASCADE,
  CONSTRAINT fk_blg_goal FOREIGN KEY (Goal_code) REFERENCES Learning_Goal(Goal_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quan hệ sách - kỹ năng
CREATE TABLE IF NOT EXISTS Book_Learning_Skill (
  Book_ID    VARCHAR(10) NOT NULL,
  Skill_code VARCHAR(20) NOT NULL,
  PRIMARY KEY (Book_ID, Skill_code),
  CONSTRAINT fk_bls_book  FOREIGN KEY (Book_ID)    REFERENCES Book_Learning_Metadata(Book_ID) ON DELETE CASCADE,
  CONSTRAINT fk_bls_skill FOREIGN KEY (Skill_code) REFERENCES Learning_Skill(Skill_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quan hệ sách - chủ đề
CREATE TABLE IF NOT EXISTS Book_Learning_Topic (
  Book_ID    VARCHAR(10) NOT NULL,
  Topic_code VARCHAR(50) NOT NULL,
  PRIMARY KEY (Book_ID, Topic_code),
  CONSTRAINT fk_blt_book  FOREIGN KEY (Book_ID)    REFERENCES Book_Learning_Metadata(Book_ID) ON DELETE CASCADE,
  CONSTRAINT fk_blt_topic FOREIGN KEY (Topic_code) REFERENCES Learning_Topic(Topic_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng quan hệ tiên quyết giữa các sách (Book -> Prerequisite Book)
CREATE TABLE IF NOT EXISTS Book_Prerequisite (
  Book_ID              VARCHAR(10) NOT NULL,
  Prerequisite_book_ID VARCHAR(10) NOT NULL,
  PRIMARY KEY (Book_ID, Prerequisite_book_ID),
  CONSTRAINT fk_bp_book FOREIGN KEY (Book_ID)              REFERENCES Book(Book_ID),
  CONSTRAINT fk_bp_pre  FOREIGN KEY (Prerequisite_book_ID) REFERENCES Book(Book_ID),
  CONSTRAINT chk_bp_no_self CHECK (Book_ID <> Prerequisite_book_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. HỒ SƠ HỌC TẬP NGƯỜI DÙNG (LEARNING PROFILE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS Learning_Profile (
  User_ID        VARCHAR(10)        NOT NULL PRIMARY KEY,
  Goal_code      VARCHAR(20)        NOT NULL,
  Level_code     VARCHAR(10)        NOT NULL,
  Language_code  VARCHAR(8)         NOT NULL DEFAULT 'EN',
  Budget_vnd     INT UNSIGNED       NOT NULL,
  Available_days SMALLINT UNSIGNED  NOT NULL,
  Daily_minutes  SMALLINT UNSIGNED  NOT NULL,
  Created_at     TIMESTAMP          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Updated_at     TIMESTAMP          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lp_user  FOREIGN KEY (User_ID)    REFERENCES User(User_ID) ON DELETE CASCADE,
  CONSTRAINT fk_lp_goal  FOREIGN KEY (Goal_code)  REFERENCES Learning_Goal(Goal_code),
  CONSTRAINT fk_lp_level FOREIGN KEY (Level_code) REFERENCES Learning_Level(Level_code),
  CONSTRAINT chk_lp_lang          CHECK (Language_code IN ('EN', 'EN_VI')),
  CONSTRAINT chk_lp_budget        CHECK (Budget_vnd BETWEEN 50000 AND 20000000),
  CONSTRAINT chk_lp_days          CHECK (Available_days BETWEEN 1 AND 365),
  CONSTRAINT chk_lp_daily_minutes CHECK (Daily_minutes BETWEEN 5 AND 600)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Các kỹ năng người dùng mong muốn học
CREATE TABLE IF NOT EXISTS Learning_Profile_Skill (
  User_ID    VARCHAR(10) NOT NULL,
  Skill_code VARCHAR(20) NOT NULL,
  PRIMARY KEY (User_ID, Skill_code),
  CONSTRAINT fk_lps_user  FOREIGN KEY (User_ID)    REFERENCES Learning_Profile(User_ID) ON DELETE CASCADE,
  CONSTRAINT fk_lps_skill FOREIGN KEY (Skill_code) REFERENCES Learning_Skill(Skill_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Danh sách sách người học tự khai đã học xong
CREATE TABLE IF NOT EXISTS Learning_Profile_Completed_Book (
  User_ID VARCHAR(10) NOT NULL,
  Book_ID VARCHAR(10) NOT NULL,
  PRIMARY KEY (User_ID, Book_ID),
  CONSTRAINT fk_lpc_user FOREIGN KEY (User_ID) REFERENCES Learning_Profile(User_ID) ON DELETE CASCADE,
  CONSTRAINT fk_lpc_book FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 4. LỘ TRÌNH MẪU (LEARNING PATH TEMPLATES)
-- ============================================================================

CREATE TABLE IF NOT EXISTS Learning_Path (
  Path_ID           VARCHAR(20)  NOT NULL PRIMARY KEY,
  Goal_code         VARCHAR(20)  NOT NULL,
  Target_level_code VARCHAR(10)  NOT NULL,
  Title             VARCHAR(150) NOT NULL,
  Description       TEXT         NULL,
  Is_active         TINYINT(1)   NOT NULL DEFAULT 1,
  CONSTRAINT fk_path_goal  FOREIGN KEY (Goal_code)         REFERENCES Learning_Goal(Goal_code),
  CONSTRAINT fk_path_level FOREIGN KEY (Target_level_code) REFERENCES Learning_Level(Level_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Learning_Path_Step (
  Step_ID         VARCHAR(30)      NOT NULL PRIMARY KEY,
  Path_ID         VARCHAR(20)      NOT NULL,
  Step_order      TINYINT UNSIGNED NOT NULL,
  Stage_code      VARCHAR(20)      NOT NULL,
  Title           VARCHAR(150)     NOT NULL,
  Description     TEXT             NULL,
  Estimated_weeks TINYINT UNSIGNED NULL,
  CONSTRAINT fk_lps_path  FOREIGN KEY (Path_ID)    REFERENCES Learning_Path(Path_ID) ON DELETE CASCADE,
  CONSTRAINT fk_lps_stage FOREIGN KEY (Stage_code) REFERENCES Learning_Stage(Stage_code),
  UNIQUE KEY uq_path_step_order (Path_ID, Step_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Learning_Path_Step_Skill (
  Step_ID    VARCHAR(30) NOT NULL,
  Skill_code VARCHAR(20) NOT NULL,
  PRIMARY KEY (Step_ID, Skill_code),
  CONSTRAINT fk_lpss_step  FOREIGN KEY (Step_ID)    REFERENCES Learning_Path_Step(Step_ID) ON DELETE CASCADE,
  CONSTRAINT fk_lpss_skill FOREIGN KEY (Skill_code) REFERENCES Learning_Skill(Skill_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. PHIÊN ĐỀ XUẤT VÀ COMBO SÁCH (RECOMMENDATION SESSION & BUNDLE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS Recommendation_Session (
  Session_ID       CHAR(36)                                        NOT NULL PRIMARY KEY,
  User_ID          VARCHAR(10)                                     NOT NULL,
  Profile_snapshot JSON                                            NOT NULL,
  Rules_version    VARCHAR(20)                                     NOT NULL DEFAULT '1',
  Status           ENUM('COMPLETE', 'PARTIAL', 'NONE')  NOT NULL,
  Created_at       TIMESTAMP                                       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rs_user FOREIGN KEY (User_ID) REFERENCES User(User_ID) ON DELETE CASCADE,
  UNIQUE KEY uq_session_owner (Session_ID, User_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Bundle (
  Bundle_ID         CHAR(36)                                        NOT NULL PRIMARY KEY,
  Session_ID        CHAR(36)                                        NOT NULL,
  User_ID           VARCHAR(10)                                     NOT NULL,
  Selection_version INT UNSIGNED                                    NOT NULL DEFAULT 1,
  Status            ENUM('COMPLETE', 'PARTIAL')                       NOT NULL,
  Summary           JSON                                            NOT NULL,
  Created_at        TIMESTAMP                                       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Updated_at        TIMESTAMP                                       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bundle_session (Session_ID),
  CONSTRAINT fk_bundle_session_owner FOREIGN KEY (Session_ID, User_ID)
    REFERENCES Recommendation_Session(Session_ID, User_ID) ON DELETE CASCADE,
  CONSTRAINT chk_bundle_version CHECK (Selection_version > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS Bundle_Item (
  Bundle_ID           CHAR(36)                 NOT NULL,
  Book_ID             VARCHAR(10)              NOT NULL,
  Kind                ENUM('INITIAL','CURRENT') NOT NULL DEFAULT 'CURRENT',
  Step_no             TINYINT UNSIGNED         NOT NULL DEFAULT 1,
  Score               DECIMAL(4,1)             NULL,
  Price_vnd_snapshot  INT UNSIGNED             NOT NULL,
  Estimated_minutes_snapshot INT UNSIGNED      NOT NULL,
  Reasons             JSON                     NULL,
  PRIMARY KEY (Bundle_ID, Book_ID, Kind),
  UNIQUE KEY uq_bundle_item_step (Bundle_ID, Kind, Step_no),
  CONSTRAINT chk_bi_score CHECK (Score BETWEEN 0 AND 100),
  CONSTRAINT chk_bi_step CHECK (Step_no > 0),
  CONSTRAINT chk_bi_minutes CHECK (Estimated_minutes_snapshot > 0),
  CONSTRAINT fk_bi_bundle FOREIGN KEY (Bundle_ID) REFERENCES Bundle(Bundle_ID) ON DELETE CASCADE,
  CONSTRAINT fk_bi_book   FOREIGN KEY (Book_ID)   REFERENCES Book(Book_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- BEGIN DRAFT SCHEMA UPGRADE
-- Complete the old draft before installing snapshot protection triggers.
DROP PROCEDURE IF EXISTS migrate_learning_030;
DELIMITER $$
CREATE PROCEDURE migrate_learning_030()
BEGIN
  -- Preflight all data before DDL. Never invent historical duration snapshots.
  IF EXISTS (SELECT 1 FROM Bundle WHERE Status NOT IN ('COMPLETE', 'PARTIAL') OR Selection_version < 1)
    OR EXISTS (SELECT 1 FROM Recommendation_Session WHERE Status NOT IN ('COMPLETE', 'PARTIAL', 'NONE'))
    OR EXISTS (SELECT 1 FROM Bundle b JOIN Recommendation_Session s ON s.Session_ID=b.Session_ID WHERE b.User_ID<>s.User_ID)
    OR EXISTS (SELECT Session_ID FROM Bundle GROUP BY Session_ID HAVING COUNT(*)>1)
    OR EXISTS (SELECT 1 FROM Bundle_Item WHERE Score < 0 OR Score > 100 OR Step_no < 1)
    OR EXISTS (SELECT Bundle_ID, Kind, Step_no FROM Bundle_Item GROUP BY Bundle_ID, Kind, Step_no HAVING COUNT(*)>1)
  THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '030: invalid legacy data; review and repair before retry';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Bundle_Item' AND COLUMN_NAME='Estimated_minutes_snapshot') THEN
    IF EXISTS (SELECT 1 FROM Bundle_Item) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '030: historical duration missing; explicit snapshot backfill required';
    END IF;
    ALTER TABLE Bundle_Item ADD COLUMN Estimated_minutes_snapshot INT UNSIGNED NOT NULL AFTER Price_vnd_snapshot;
  ELSE
    IF EXISTS (SELECT 1 FROM Bundle_Item WHERE Estimated_minutes_snapshot IS NULL OR Estimated_minutes_snapshot < 1) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '030: incomplete duration backfill; positive historical minutes required';
    END IF;
  END IF;
  ALTER TABLE Bundle_Item MODIFY Estimated_minutes_snapshot INT UNSIGNED NOT NULL;

  IF EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bp_book' AND DELETE_RULE='CASCADE') THEN
    ALTER TABLE Book_Prerequisite DROP FOREIGN KEY fk_bp_book;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bp_book') THEN
    ALTER TABLE Book_Prerequisite ADD CONSTRAINT fk_bp_book FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Recommendation_Session' AND INDEX_NAME='uq_session_owner') THEN
    ALTER TABLE Recommendation_Session ADD UNIQUE KEY uq_session_owner (Session_ID, User_ID);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Bundle' AND INDEX_NAME='uq_bundle_session') THEN
    ALTER TABLE Bundle ADD UNIQUE KEY uq_bundle_session (Session_ID);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bundle_session_owner') THEN
    ALTER TABLE Bundle ADD CONSTRAINT fk_bundle_session_owner FOREIGN KEY (Session_ID, User_ID)
      REFERENCES Recommendation_Session(Session_ID, User_ID) ON DELETE CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bundle_session') THEN
    ALTER TABLE Bundle DROP FOREIGN KEY fk_bundle_session;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bundle_user') THEN
    ALTER TABLE Bundle DROP FOREIGN KEY fk_bundle_user;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Bundle' AND INDEX_NAME='fk_bundle_session') THEN
    ALTER TABLE Bundle DROP INDEX fk_bundle_session;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Bundle' AND INDEX_NAME='fk_bundle_user') THEN
    ALTER TABLE Bundle DROP INDEX fk_bundle_user;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='chk_bundle_version') THEN
    ALTER TABLE Bundle ADD CONSTRAINT chk_bundle_version CHECK (Selection_version > 0);
  END IF;
  ALTER TABLE Recommendation_Session MODIFY Status ENUM('COMPLETE','PARTIAL','NONE') NOT NULL;
  ALTER TABLE Bundle MODIFY Status ENUM('COMPLETE','PARTIAL') NOT NULL;

  IF NOT EXISTS (SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Bundle_Item' AND INDEX_NAME='uq_bundle_item_step') THEN
    ALTER TABLE Bundle_Item ADD UNIQUE KEY uq_bundle_item_step (Bundle_ID, Kind, Step_no);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='chk_bi_score') THEN
    ALTER TABLE Bundle_Item ADD CONSTRAINT chk_bi_score CHECK (Score BETWEEN 0 AND 100);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='chk_bi_step') THEN
    ALTER TABLE Bundle_Item ADD CONSTRAINT chk_bi_step CHECK (Step_no > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='chk_bi_minutes') THEN
    ALTER TABLE Bundle_Item ADD CONSTRAINT chk_bi_minutes CHECK (Estimated_minutes_snapshot > 0);
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bi_book' AND DELETE_RULE='CASCADE') THEN
    ALTER TABLE Bundle_Item DROP FOREIGN KEY fk_bi_book;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_bi_book') THEN
    ALTER TABLE Bundle_Item ADD CONSTRAINT fk_bi_book FOREIGN KEY (Book_ID) REFERENCES Book(Book_ID);
  END IF;
END$$
DELIMITER ;
CALL migrate_learning_030();
DROP PROCEDURE migrate_learning_030;
-- END DRAFT SCHEMA UPGRADE

-- INITIAL snapshots cannot be edited/deleted individually, or created by converting CURRENT.
-- Deleting the owning bundle/user may cascade all snapshots as part of its lifecycle.
-- Services must insert INITIAL and CURRENT together in a transaction at generation;
-- later updates/reset touch CURRENT only. Insert-time completeness is a service invariant.
DELIMITER $$
CREATE TRIGGER IF NOT EXISTS trg_bundle_initial_update
BEFORE UPDATE ON Bundle_Item FOR EACH ROW
BEGIN
  IF OLD.Kind = 'INITIAL' OR NEW.Kind = 'INITIAL' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INITIAL bundle snapshot is immutable';
  END IF;
END$$
CREATE TRIGGER IF NOT EXISTS trg_bundle_initial_delete
BEFORE DELETE ON Bundle_Item FOR EACH ROW
BEGIN
  IF OLD.Kind = 'INITIAL' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INITIAL bundle snapshot is immutable';
  END IF;
END$$
DELIMITER ;

-- ============================================================================
-- 6. VIEWS KIỂM TRA TÍNH TOÀN VẸN & CHU TRÌNH (INTEGRITY & CYCLE VIEWS)
-- ============================================================================

-- View 1: Audit TOÀN catalog: schema nền chưa có active; nối BAO-04 khi có contract.
CREATE OR REPLACE VIEW v_learning_metadata_missing AS
SELECT 
  b.Book_ID,
  b.Title,
  b.Stock_quantity,
  b.Price,
  CASE 
    WHEN blm.Book_ID IS NULL THEN 'MISSING_METADATA_RECORD'
    WHEN (SELECT COUNT(*) FROM Book_Learning_Goal WHERE Book_ID = b.Book_ID) = 0 THEN 'MISSING_GOALS'
    WHEN (SELECT COUNT(*) FROM Book_Learning_Skill WHERE Book_ID = b.Book_ID) = 0 THEN 'MISSING_SKILLS'
    ELSE 'COMPLETE'
  END AS Metadata_status
FROM Book b
LEFT JOIN Book_Learning_Metadata blm ON b.Book_ID = blm.Book_ID
WHERE blm.Book_ID IS NULL 
   OR (SELECT COUNT(*) FROM Book_Learning_Goal WHERE Book_ID = b.Book_ID) = 0
   OR (SELECT COUNT(*) FROM Book_Learning_Skill WHERE Book_ID = b.Book_ID) = 0;

-- View 2: Kiểm tra metadata không hợp lệ (ví dụ: Level_min rank > Level_max rank hoặc minutes <= 0)
CREATE OR REPLACE VIEW v_learning_metadata_invalid AS
SELECT 
  blm.Book_ID,
  blm.Level_min,
  l_min.Rank_order AS Level_min_rank,
  blm.Level_max,
  l_max.Rank_order AS Level_max_rank,
  blm.Estimated_minutes,
  CASE 
    WHEN l_min.Rank_order > l_max.Rank_order THEN 'LEVEL_MIN_GREATER_THAN_MAX'
    WHEN blm.Estimated_minutes <= 0 THEN 'NON_POSITIVE_MINUTES'
    ELSE 'UNKNOWN'
  END AS Invalid_reason
FROM Book_Learning_Metadata blm
JOIN Learning_Level l_min ON blm.Level_min = l_min.Level_code
JOIN Learning_Level l_max ON blm.Level_max = l_max.Level_code
WHERE l_min.Rank_order > l_max.Rank_order OR blm.Estimated_minutes <= 0;

-- View 3: Phát hiện chu trình trong đồ thị tiên quyết sách (Prerequisite cycles)
CREATE OR REPLACE VIEW v_book_prerequisite_cycles AS
WITH RECURSIVE Reachable (origin_book_id, reachable_book_id) AS (
  SELECT Book_ID, Prerequisite_book_ID FROM Book_Prerequisite
  UNION DISTINCT
  SELECT r.origin_book_id, bp.Prerequisite_book_ID
  FROM Reachable r
  JOIN Book_Prerequisite bp ON r.reachable_book_id = bp.Book_ID
)
SELECT origin_book_id AS Book_ID
FROM Reachable
WHERE origin_book_id = reachable_book_id;
-- No arbitrary depth truncation. MySQL recursion errors must propagate to callers.
