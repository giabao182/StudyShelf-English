function createStockError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

async function adjustStock(bookId, delta, options = {}) {
    if (typeof bookId !== 'string' || bookId.trim().length === 0) {
        throw createStockError('INVALID_BOOK_ID', 'A book ID is required.');
    }
    if (!Number.isSafeInteger(delta) || delta === 0) {
        throw createStockError('INVALID_STOCK_DELTA', 'Stock delta must be a non-zero safe integer.');
    }
    if (typeof options.reason !== 'string' || options.reason.trim().length === 0) {
        throw createStockError('INVALID_STOCK_REASON', 'A stock adjustment reason is required.');
    }

    const ownsConnection = !options.connection;
    const connection = options.connection || await require('../config/db').getConnection();
    let transactionStarted = false;

    try {
        if (ownsConnection) {
            await connection.beginTransaction();
            transactionStarted = true;
        }

        const [books] = await connection.query(
            'SELECT Stock_quantity FROM Book WHERE Book_ID = ? FOR UPDATE',
            [bookId]
        );
        if (books.length === 0) {
            throw createStockError('BOOK_NOT_FOUND', `Book ${bookId} was not found.`);
        }

        const currentStock = Number(books[0].Stock_quantity);
        const nextStock = currentStock + delta;
        if (!Number.isSafeInteger(currentStock) || !Number.isSafeInteger(nextStock)) {
            throw createStockError('INVALID_STOCK_DELTA', 'Stock adjustment is outside the supported integer range.');
        }
        if (nextStock < 0) {
            throw createStockError('INSUFFICIENT_STOCK', 'Stock adjustment cannot make inventory negative.');
        }
        if (nextStock > 2147483647) {
            throw createStockError('STOCK_LIMIT_EXCEEDED', 'Stock adjustment exceeds the database integer limit.');
        }

        const [result] = await connection.query(
            'UPDATE Book SET Stock_quantity = ? WHERE Book_ID = ?',
            [nextStock, bookId]
        );
        if (result.affectedRows !== 1) {
            throw createStockError('STOCK_UPDATE_FAILED', `Could not update stock for book ${bookId}.`);
        }

        if (transactionStarted) {
            await connection.commit();
            transactionStarted = false;
        }

        return {
            bookId,
            previousStock: currentStock,
            stock: nextStock,
            delta,
            reason: options.reason.trim(),
        };
    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (ownsConnection) {
            connection.release();
        }
    }
}

module.exports = { adjustStock };
