-- ============================================================================
-- 040_recommendation_events.sql
-- PHONG-19: Funnel and conversion analytics for learning recommendations
-- Tracks: SURVEY_COMPLETED, RECOMMENDATION_GENERATED, BUNDLE_ACCEPTED, PURCHASE_COMPLETED
-- ============================================================================

CREATE TABLE IF NOT EXISTS Recommendation_Event (
    Event_ID BIGINT AUTO_INCREMENT PRIMARY KEY,
    User_ID VARCHAR(10) NOT NULL,
    Event_Type ENUM(
        'SURVEY_COMPLETED',
        'RECOMMENDATION_GENERATED',
        'BUNDLE_ACCEPTED',
        'PURCHASE_COMPLETED'
    ) NOT NULL,
    Session_ID VARCHAR(36) NULL,
    Bundle_ID VARCHAR(36) NULL,
    Request_ID VARCHAR(64) NOT NULL,
    Metadata JSON NULL,
    Created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_rec_event_request UNIQUE (User_ID, Request_ID, Event_Type),
    INDEX idx_rec_event_user_type (User_ID, Event_Type),
    INDEX idx_rec_event_bundle (Bundle_ID),
    INDEX idx_rec_event_session (Session_ID),
    INDEX idx_rec_event_created (Created_at),
    CONSTRAINT fk_rec_event_user FOREIGN KEY (User_ID) REFERENCES User (User_ID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

