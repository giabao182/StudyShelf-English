-- One current challenge per account. Both OTP and JWT consume the same row.
-- Do not persist plaintext OTPs or reset links.
CREATE TABLE IF NOT EXISTS Password_Reset_Challenge (
    User_ID VARCHAR(10) NOT NULL PRIMARY KEY,
    Challenge_ID CHAR(36) NOT NULL UNIQUE,
    Otp_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    Expires_at DATETIME(3) NOT NULL,
    Sent_at DATETIME(3) NOT NULL,
    Attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    Used_at DATETIME(3) NULL,
    CONSTRAINT fk_password_reset_user FOREIGN KEY (User_ID)
        REFERENCES User (User_ID) ON DELETE CASCADE,
    CONSTRAINT chk_password_reset_attempts CHECK (Attempts <= 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
