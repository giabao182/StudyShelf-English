SET @migration_ddl = IF(
    (SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'Order'
       AND COLUMN_NAME = 'inventory_restored') = 0,
    'ALTER TABLE `Order` ADD COLUMN inventory_restored BOOLEAN NOT NULL DEFAULT FALSE',
    'DO 0'
);
PREPARE migration_statement FROM @migration_ddl;
EXECUTE migration_statement;
DEALLOCATE PREPARE migration_statement;
