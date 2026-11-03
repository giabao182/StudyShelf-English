-- BAO-04: additive catalog migration. Existing orders and stock are preserved.
ALTER TABLE Book
  ADD COLUMN Description TEXT NULL,
  ADD COLUMN Status VARCHAR(16) NOT NULL DEFAULT 'active',
  ADD COLUMN Updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD CONSTRAINT chk_book_catalog_status CHECK (Status IN ('active', 'hidden')),
  ADD INDEX idx_book_catalog_price (Status, Price, Book_ID),
  ADD INDEX idx_book_catalog_title (Status, Title);
