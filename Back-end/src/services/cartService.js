function createCartError(code, message, status = 400, details) {
    const error = new Error(message);
    error.code = code;
    error.status = status;
    if (details !== undefined) error.details = details;
    return error;
}

function parseQuantity(value) {
    if (!Number.isSafeInteger(value) || value < 1 || value > 2147483647) {
        throw createCartError('INVALID_QUANTITY', 'Quantity must be a positive 32-bit integer.');
    }
    return value;
}

function normalizeItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw createCartError('INVALID_INPUT', 'At least one book is required.');
    }

    const quantities = new Map();
    for (const item of items) {
        if (!item || typeof item.bookId !== 'string' || item.bookId.trim().length === 0) {
            throw createCartError('INVALID_BOOK_ID', 'Each cart item must have a book ID.');
        }
        const quantity = parseQuantity(item.quantity);
        const bookId = item.bookId.trim();
        const combinedQuantity = (quantities.get(bookId) || 0) + quantity;
        if (!Number.isSafeInteger(combinedQuantity) || combinedQuantity > 2147483647) {
            throw createCartError('INVALID_QUANTITY', 'Combined quantity exceeds the supported range.');
        }
        quantities.set(bookId, combinedQuantity);
    }

    return [...quantities]
        .map(([bookId, quantity]) => ({ bookId, quantity }))
        .sort((left, right) => left.bookId.localeCompare(right.bookId));
}

function parseIntegerAmount(value, label) {
    const amount = Number(value);
    if (!Number.isSafeInteger(amount) || amount < 0) {
        throw createCartError('INVALID_PRICE', `${label} is not a valid integer VND amount.`, 500);
    }
    return amount;
}

function createCartService(db) {
    async function withTransaction(callback, connection) {
        if (connection) return callback(connection);

        const transaction = await db.getConnection();
        let started = false;
        try {
            await transaction.beginTransaction();
            started = true;
            const result = await callback(transaction);
            await transaction.commit();
            started = false;
            return result;
        } catch (error) {
            if (started) await transaction.rollback();
            throw error;
        } finally {
            transaction.release();
        }
    }

    async function getCartId(userId, connection, lock = false) {
        const sql = `SELECT Cart_ID FROM Buyer WHERE User_ID = ?${lock ? ' FOR UPDATE' : ''}`;
        const [buyers] = await connection.query(sql, [userId]);
        if (buyers.length === 0) {
            throw createCartError('CART_NOT_FOUND', 'No cart is associated with this account.', 404);
        }
        return buyers[0].Cart_ID;
    }

    async function loadBooks(bookIds, connection) {
        const [books] = await connection.query(
            `SELECT Book_ID, Price, Stock_quantity, Status
             FROM Book
             WHERE Book_ID IN (?)
             ORDER BY Book_ID
             FOR UPDATE`,
            [bookIds]
        );
        const byId = new Map(books.map(book => [book.Book_ID, book]));
        const missingIds = bookIds.filter(bookId => !byId.has(bookId));
        if (missingIds.length > 0) {
            throw createCartError('BOOK_NOT_FOUND', `Book not found: ${missingIds.join(', ')}.`, 404);
        }
        return byId;
    }

    async function getCart(userId, options = {}) {
        const connection = options.connection || db;
        const [rows] = await connection.query(
            `SELECT Buyer.Cart_ID,
                    Cart_Item.Cart_Item_ID,
                    Cart_Item.Book_ID,
                    Cart_Item.Quantity,
                    Cart_Item.Price AS Legacy_Item_Price,
                    Cart_Item.source_bundle_id,
                    Book.Title AS Book_Title,
                    Book.Price AS Current_Price,
                    Book.Stock_quantity,
                    Book.Status AS Book_Status
             FROM Buyer
             LEFT JOIN Cart_Item ON Cart_Item.Cart_ID = Buyer.Cart_ID
             LEFT JOIN Book ON Book.Book_ID = Cart_Item.Book_ID
             WHERE Buyer.User_ID = ?
             ORDER BY Cart_Item.Added_date, Cart_Item.Cart_Item_ID`,
            [userId]
        );
        if (rows.length === 0) {
            throw createCartError('CART_NOT_FOUND', 'No cart is associated with this account.', 404);
        }

        const items = rows.filter(row => row.Cart_Item_ID !== null).map(row => {
            const quantity = Number(row.Quantity);
            if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                throw createCartError('INVALID_CART_DATA', 'The cart contains an invalid quantity.', 500);
            }
            const priceVnd = parseIntegerAmount(row.Current_Price, `Price for ${row.Book_ID}`);
            const lineTotalBigInt = BigInt(priceVnd) * BigInt(quantity);
            if (lineTotalBigInt > BigInt(Number.MAX_SAFE_INTEGER)) {
                throw createCartError('PRICE_LIMIT_EXCEEDED', 'Cart line total exceeds the supported range.', 500);
            }
            return {
                itemId: row.Cart_Item_ID,
                bookId: row.Book_ID,
                title: row.Book_Title,
                priceVnd,
                quantity,
                lineTotalVnd: Number(lineTotalBigInt),
                stock: Number(row.Stock_quantity),
                sourceBundleId: row.source_bundle_id || null,
                Cart_Item_ID: row.Cart_Item_ID,
                Book_ID: row.Book_ID,
                Book_Title: row.Book_Title,
                Item_Price: priceVnd,
                Quantity: quantity,
            };
        });
        const subtotal = items.reduce((total, item) => total + BigInt(item.lineTotalVnd), 0n);
        if (subtotal > BigInt(Number.MAX_SAFE_INTEGER)) {
            throw createCartError('PRICE_LIMIT_EXCEEDED', 'Cart subtotal exceeds the supported range.', 500);
        }

        return { items, subtotalVnd: Number(subtotal) };
    }

    async function addItemsToCart(userId, items, options = {}) {
        const normalizedItems = normalizeItems(items);
        const sourceBundleId = options.sourceBundleId ?? null;
        if (
            sourceBundleId !== null
            && (typeof sourceBundleId !== 'string' || sourceBundleId.trim().length === 0)
        ) {
            throw createCartError('INVALID_BUNDLE_ID', 'Bundle ID must be a non-empty string.');
        }

        return withTransaction(async connection => {
            const cartId = await getCartId(userId, connection, true);
            const books = await loadBooks(
                normalizedItems.map(item => item.bookId),
                connection
            );

            for (const item of normalizedItems) {
                const book = books.get(item.bookId);
                if (book.Status !== 'active') {
                    throw createCartError('BOOK_UNAVAILABLE', 'A book is no longer available for sale.', 409, [
                        { bookId: item.bookId },
                    ]);
                }

                const [cartRows] = await connection.query(
                    `SELECT Cart_Item_ID, Quantity, source_bundle_id
                     FROM Cart_Item
                     WHERE Cart_ID = ? AND Book_ID = ?
                     ORDER BY Cart_Item_ID
                     FOR UPDATE`,
                    [cartId, item.bookId]
                );
                const currentQuantity = cartRows.reduce((total, row) => total + Number(row.Quantity), 0);
                const requestedTotal = currentQuantity + item.quantity;
                const available = Number(book.Stock_quantity);
                if (!Number.isSafeInteger(available) || requestedTotal > available) {
                    throw createCartError('OUT_OF_STOCK', 'Requested quantity exceeds available stock.', 409, [
                        { bookId: item.bookId, requested: requestedTotal, available },
                    ]);
                }

                const price = book.Price;
                const matchingItem = cartRows.find(row => {
                    const rowSourceBundleId = row.source_bundle_id || null;
                    return rowSourceBundleId === sourceBundleId;
                });
                if (matchingItem) {
                    const newQuantity = Number(matchingItem.Quantity) + item.quantity;
                    await connection.query(
                        'UPDATE Cart_Item SET Quantity = ?, Price = ? WHERE Cart_Item_ID = ? AND Cart_ID = ?',
                        [newQuantity, price, matchingItem.Cart_Item_ID, cartId]
                    );
                } else {
                    await connection.query(
                        `INSERT INTO Cart_Item
                         (Cart_ID, Book_ID, Quantity, Price, Added_date, source_bundle_id)
                         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?)`,
                        [cartId, item.bookId, item.quantity, price, sourceBundleId]
                    );
                }
            }
            return getCart(userId, { connection });
        }, options.connection);
    }

    async function addBook(userId, item) {
        if (!item || typeof item !== 'object') {
            throw createCartError('INVALID_INPUT', 'A book ID and quantity are required.');
        }
        return addItemsToCart(userId, [{ bookId: item.bookId, quantity: item.quantity }]);
    }

    async function setQuantity(userId, itemId, quantity) {
        if (typeof itemId !== 'string' || itemId.trim().length === 0) {
            throw createCartError('INVALID_CART_ITEM_ID', 'Cart item ID is required.');
        }
        const targetQuantity = parseQuantity(quantity);

        return withTransaction(async connection => {
            const cartId = await getCartId(userId, connection, true);
            const [items] = await connection.query(
                `SELECT Cart_Item_ID, Book_ID
                 FROM Cart_Item
                 WHERE Cart_Item_ID = ? AND Cart_ID = ?
                 FOR UPDATE`,
                [itemId, cartId]
            );
            if (items.length === 0) {
                throw createCartError('CART_ITEM_NOT_FOUND', 'Cart item was not found.', 404);
            }

            const bookId = items[0].Book_ID;
            const [books] = await connection.query(
                `SELECT Book_ID, Price, Stock_quantity, Status
                 FROM Book
                 WHERE Book_ID = ?
                 FOR UPDATE`,
                [bookId]
            );
            if (books.length === 0) {
                throw createCartError('BOOK_NOT_FOUND', 'Book was not found.', 404);
            }
            const book = books[0];
            if (book.Status !== 'active') {
                throw createCartError('BOOK_UNAVAILABLE', 'A book is no longer available for sale.', 409, [
                    { bookId },
                ]);
            }

            const [totals] = await connection.query(
                `SELECT COALESCE(SUM(Quantity), 0) AS Quantity
                 FROM Cart_Item
                 WHERE Cart_ID = ? AND Book_ID = ? AND Cart_Item_ID <> ?`,
                [cartId, bookId, itemId]
            );
            const requestedTotal = Number(totals[0].Quantity) + targetQuantity;
            const available = Number(book.Stock_quantity);
            if (!Number.isSafeInteger(available) || requestedTotal > available) {
                throw createCartError('OUT_OF_STOCK', 'Requested quantity exceeds available stock.', 409, [
                    { bookId, requested: requestedTotal, available },
                ]);
            }

            await connection.query(
                'UPDATE Cart_Item SET Quantity = ?, Price = ? WHERE Cart_Item_ID = ? AND Cart_ID = ?',
                [targetQuantity, book.Price, itemId, cartId]
            );
            return getCart(userId, { connection });
        });
    }

    async function removeItem(userId, itemId) {
        if (typeof itemId !== 'string' || itemId.trim().length === 0) {
            throw createCartError('INVALID_CART_ITEM_ID', 'Cart item ID is required.');
        }
        return withTransaction(async connection => {
            const cartId = await getCartId(userId, connection, true);
            const [result] = await connection.query(
                'DELETE FROM Cart_Item WHERE Cart_Item_ID = ? AND Cart_ID = ?',
                [itemId, cartId]
            );
            if (result.affectedRows !== 1) {
                throw createCartError('CART_ITEM_NOT_FOUND', 'Cart item was not found.', 404);
            }
            return getCart(userId, { connection });
        });
    }

    return { getCart, addBook, addItemsToCart, setQuantity, removeItem };
}

const database = {
    getConnection: (...args) => require('../config/db').getConnection(...args),
    query: (...args) => require('../config/db').query(...args),
};
const service = createCartService(database);

module.exports = {
    createCartService,
    ...service,
};
