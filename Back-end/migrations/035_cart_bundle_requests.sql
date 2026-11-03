CREATE TABLE IF NOT EXISTS Cart_Bundle_Request (
    User_ID VARCHAR(10) NOT NULL,
    Request_ID CHAR(36) NOT NULL,
    Bundle_ID CHAR(36) NOT NULL,
    Selection_version INT UNSIGNED NOT NULL,
    Created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (User_ID, Request_ID),
    CONSTRAINT fk_cart_bundle_request_user
        FOREIGN KEY (User_ID) REFERENCES User(User_ID) ON DELETE CASCADE,
    CONSTRAINT chk_cart_bundle_request_selection_version
        CHECK (Selection_version > 0),
    KEY idx_cart_bundle_request_bundle (Bundle_ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
