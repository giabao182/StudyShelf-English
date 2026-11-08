SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'subtotal_amount') = 0,
    'ALTER TABLE `Order` ADD COLUMN subtotal_amount DECIMAL(12,2) NULL',
    'SELECT 1'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'discount_amount') = 0,
    'ALTER TABLE `Order` ADD COLUMN discount_amount DECIMAL(12,2) NULL',
    'SELECT 1'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'shipping_fee') = 0,
    'ALTER TABLE `Order` ADD COLUMN shipping_fee DECIMAL(12,2) NULL',
    'SELECT 1'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'total_amount') = 0,
    'ALTER TABLE `Order` ADD COLUMN total_amount DECIMAL(12,2) NULL',
    'SELECT 1'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'currency') = 0,
    'ALTER TABLE `Order` ADD COLUMN currency CHAR(3) NULL',
    'SELECT 1'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'shipping_option_id') = 0,
    'ALTER TABLE `Order` ADD COLUMN shipping_option_id VARCHAR(32) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'shipping_recipient') = 0,
    'ALTER TABLE `Order` ADD COLUMN shipping_recipient VARCHAR(100) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'shipping_phone') = 0,
    'ALTER TABLE `Order` ADD COLUMN shipping_phone VARCHAR(20) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'shipping_address') = 0,
    'ALTER TABLE `Order` ADD COLUMN shipping_address VARCHAR(500) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'payment_method') = 0,
    'ALTER TABLE `Order` ADD COLUMN payment_method VARCHAR(50) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order' AND COLUMN_NAME = 'idempotency_key') = 0,
    'ALTER TABLE `Order` ADD COLUMN idempotency_key VARCHAR(100) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Payment' AND COLUMN_NAME = 'idempotency_key') = 0,
    'ALTER TABLE Payment ADD COLUMN idempotency_key VARCHAR(100) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order_Detail' AND COLUMN_NAME = 'source_bundle_id') = 0,
    'ALTER TABLE Order_Detail ADD COLUMN source_bundle_id VARCHAR(36) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Cart_Item' AND COLUMN_NAME = 'source_bundle_id') = 0,
    'ALTER TABLE Cart_Item ADD COLUMN source_bundle_id VARCHAR(36) NULL',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

ALTER TABLE `Order`
    MODIFY COLUMN Status ENUM('pending','confirmed','processing','shipping','canceled','delivered')
    DEFAULT 'pending';

ALTER TABLE Payment
    MODIFY COLUMN Pay_Status ENUM('pending','success','failed','canceled')
    DEFAULT 'pending';

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order'
       AND INDEX_NAME = 'uq_order_buyer_idempotency') = 0,
    'CREATE UNIQUE INDEX uq_order_buyer_idempotency ON `Order` (Buyer_ID, idempotency_key)',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Payment'
       AND INDEX_NAME = 'uq_payment_idempotency') = 0,
    'CREATE UNIQUE INDEX uq_payment_idempotency ON Payment (idempotency_key)',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Order_Detail'
       AND INDEX_NAME = 'idx_order_detail_source_bundle') = 0,
    'CREATE INDEX idx_order_detail_source_bundle ON Order_Detail (source_bundle_id)',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Cart_Item'
       AND INDEX_NAME = 'idx_cart_item_source_bundle') = 0,
    'CREATE INDEX idx_cart_item_source_bundle ON Cart_Item (source_bundle_id)',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Shipping'
       AND INDEX_NAME = 'uq_shipping_tracking_num') = 0,
    'CREATE UNIQUE INDEX uq_shipping_tracking_num ON Shipping (Tracking_num)',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_order_detail_stock_guard$$
CREATE TRIGGER trg_order_detail_stock_guard
BEFORE INSERT ON Order_Detail
FOR EACH ROW
BEGIN
    DECLARE available_stock INT DEFAULT NULL;
    SELECT Stock_quantity INTO available_stock
    FROM Book
    WHERE Book_ID = NEW.Book_ID
    FOR UPDATE;

    IF available_stock IS NULL OR NEW.Quantity IS NULL OR NEW.Quantity <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid book or order quantity';
    END IF;

    IF available_stock < NEW.Quantity THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot order: insufficient stock';
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_enforce_stock_rule$$
CREATE TRIGGER trg_enforce_stock_rule
BEFORE UPDATE ON Order_Detail
FOR EACH ROW
BEGIN
    DECLARE available_stock INT DEFAULT NULL;
    DECLARE stock_delta INT;

    IF NEW.Book_ID <> OLD.Book_ID THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order detail book cannot be changed';
    END IF;

    SELECT Stock_quantity INTO available_stock
    FROM Book
    WHERE Book_ID = NEW.Book_ID
    FOR UPDATE;

    IF available_stock IS NULL OR NEW.Quantity IS NULL OR NEW.Quantity <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid book or order quantity';
    END IF;

    SET stock_delta = NEW.Quantity - OLD.Quantity;
    IF available_stock < stock_delta THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot update order: insufficient stock';
    END IF;

    UPDATE Book
    SET Stock_quantity = available_stock - stock_delta
    WHERE Book_ID = NEW.Book_ID;
END$$

DROP TRIGGER IF EXISTS UpdateStockAfterOrderDetailInsert$$
CREATE TRIGGER UpdateStockAfterOrderDetailInsert
AFTER INSERT ON Order_Detail
FOR EACH ROW
BEGIN
    UPDATE Book
    SET Stock_quantity = Stock_quantity - NEW.Quantity
    WHERE Book_ID = NEW.Book_ID;
END$$

DROP TRIGGER IF EXISTS trg_restore_stock_after_order_detail_delete$$
CREATE TRIGGER trg_restore_stock_after_order_detail_delete
AFTER DELETE ON Order_Detail
FOR EACH ROW
BEGIN
    UPDATE Book
    SET Stock_quantity = Stock_quantity + OLD.Quantity
    WHERE Book_ID = OLD.Book_ID;
END$$

DELIMITER ;
