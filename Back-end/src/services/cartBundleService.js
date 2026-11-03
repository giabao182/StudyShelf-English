const cartService = require('./cartService');
const { calculateBookSubtotal } = require('./pricingService');

function createBundleError(code, message, status = 400, details) {
    const error = new Error(message);
    error.code = code;
    error.status = status;
    if (details !== undefined) error.details = details;
    return error;
}

function parseJson(value, label) {
    if (value && typeof value === 'object') return value;
    if (typeof value !== 'string') {
        throw createBundleError('INVALID_BUNDLE', `The saved ${label} is invalid.`, 422);
    }
    try {
        return JSON.parse(value);
    } catch (error) {
        throw createBundleError('INVALID_BUNDLE', `The saved ${label} is invalid.`, 422);
    }
}

function readBudget(profileSnapshot, summary) {
    const budget = profileSnapshot.budgetVnd ?? summary.budgetVnd;
    if (!Number.isSafeInteger(budget) || budget <= 0) {
        throw createBundleError('INVALID_BUNDLE', 'The saved bundle has no valid book budget.', 422);
    }
    return budget;
}

function validateUuid(value, field) {
    if (
        typeof value !== 'string'
        || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ) {
        throw createBundleError('INVALID_INPUT', `${field} must be a UUID.`);
    }
}

function createCartBundleService({ db: database, cart, pricing }) {
    async function addBundle(userId, bundleId, requestId) {
        validateUuid(bundleId, 'bundleId');
        validateUuid(requestId, 'requestId');

        const connection = await database.getConnection();
        let started = false;
        try {
            await connection.beginTransaction();
            started = true;

            const [buyers] = await connection.query(
                'SELECT Cart_ID FROM Buyer WHERE User_ID = ? FOR UPDATE',
                [userId]
            );
            if (buyers.length === 0) {
                throw createBundleError('CART_NOT_FOUND', 'No cart is associated with this account.', 404);
            }

            const [priorRequests] = await connection.query(
                `SELECT Bundle_ID, Selection_version
                 FROM Cart_Bundle_Request
                 WHERE User_ID = ? AND Request_ID = ?
                 FOR UPDATE`,
                [userId, requestId]
            );
            if (priorRequests.length > 0) {
                if (priorRequests[0].Bundle_ID !== bundleId) {
                    throw createBundleError(
                        'IDEMPOTENCY_CONFLICT',
                        'This request ID was already used for a different bundle.',
                        409
                    );
                }
                const cartResult = await cart.getCart(userId, { connection });
                await connection.commit();
                started = false;
                return cartResult;
            }

            const [bundles] = await connection.query(
                `SELECT Bundle.Bundle_ID, Bundle.Session_ID, Bundle.Selection_version,
                        Bundle.Status, Bundle.Summary, Recommendation_Session.Profile_snapshot
                 FROM Bundle
                 JOIN Recommendation_Session
                   ON Recommendation_Session.Session_ID = Bundle.Session_ID
                  AND Recommendation_Session.User_ID = Bundle.User_ID
                 WHERE Bundle.Bundle_ID = ? AND Bundle.User_ID = ?
                 FOR UPDATE`,
                [bundleId, userId]
            );
            if (bundles.length === 0) {
                throw createBundleError('BUNDLE_NOT_FOUND', 'Bundle was not found.', 404);
            }
            const bundle = bundles[0];
            if (!['COMPLETE', 'PARTIAL'].includes(bundle.Status)) {
                throw createBundleError('INVALID_BUNDLE', 'This bundle is not available to add to the cart.', 422);
            }

            const [bundleItems] = await connection.query(
                `SELECT Book_ID, Step_no, Price_vnd_snapshot
                 FROM Bundle_Item
                 WHERE Bundle_ID = ? AND Kind = 'CURRENT'
                 ORDER BY Step_no, Book_ID
                 FOR UPDATE`,
                [bundleId]
            );
            if (bundleItems.length === 0 || bundleItems.length > 6) {
                throw createBundleError('INVALID_BUNDLE', 'The saved bundle has no valid book selection.', 422);
            }

            const bookIds = bundleItems.map(item => item.Book_ID);
            if (new Set(bookIds).size !== bookIds.length) {
                throw createBundleError('INVALID_BUNDLE', 'The saved bundle contains duplicate books.', 422);
            }
            const items = bundleItems.map(item => ({ bookId: item.Book_ID, quantity: 1 }));
            const [currentBooks] = await connection.query(
                `SELECT Book_ID, Price, Stock_quantity, Status
                 FROM Book
                 WHERE Book_ID IN (?)
                 ORDER BY Book_ID
                 FOR UPDATE`,
                [bookIds]
            );
            const booksById = new Map(currentBooks.map(book => [book.Book_ID, book]));
            const missingIds = bookIds.filter(bookId => !booksById.has(bookId));
            if (missingIds.length > 0) {
                throw createBundleError('BOOK_UNAVAILABLE', 'A book in this bundle is no longer available.', 409, [
                    ...missingIds.map(bookId => ({ bookId })),
                ]);
            }

            const unavailable = items.filter(item => {
                const book = booksById.get(item.bookId);
                return book.Status !== 'active' || Number(book.Stock_quantity) < 1;
            });
            if (unavailable.length > 0) {
                throw createBundleError('OUT_OF_STOCK', 'A book in this bundle is no longer available.', 409, [
                    ...unavailable.map(item => ({
                        bookId: item.bookId,
                        available: Number(booksById.get(item.bookId).Stock_quantity),
                    })),
                ]);
            }

            const profileSnapshot = parseJson(bundle.Profile_snapshot, 'profile snapshot');
            const summary = parseJson(bundle.Summary, 'bundle summary');
            const budgetVnd = readBudget(profileSnapshot, summary);
            const price = await pricing.calculateBookSubtotal(items, { connection });
            if (price.subtotalVnd > budgetVnd) {
                throw createBundleError(
                    'BUDGET_EXCEEDED',
                    'Current book prices exceed the budget saved with this bundle.',
                    409,
                    { budgetVnd, currentSubtotalVnd: price.subtotalVnd }
                );
            }

            const priceChanges = bundleItems.flatMap(item => {
                const currentPriceVnd = Number(booksById.get(item.Book_ID).Price);
                const snapshotPriceVnd = Number(item.Price_vnd_snapshot);
                if (currentPriceVnd === snapshotPriceVnd) return [];
                return [{
                    bookId: item.Book_ID,
                    previousPriceVnd: snapshotPriceVnd,
                    currentPriceVnd,
                }];
            });
            if (priceChanges.length > 0) {
                throw createBundleError(
                    'PRICE_CHANGED',
                    'A book price changed after this bundle was saved. Review the current prices before adding it.',
                    409,
                    { budgetVnd, currentSubtotalVnd: price.subtotalVnd, changedItems: priceChanges }
                );
            }

            const cartResult = await cart.addItemsToCart(userId, items, {
                connection,
                sourceBundleId: bundleId,
            });
            await connection.query(
                `INSERT INTO Cart_Bundle_Request
                 (User_ID, Request_ID, Bundle_ID, Selection_version)
                 VALUES (?, ?, ?, ?)`,
                [userId, requestId, bundleId, bundle.Selection_version]
            );
            await connection.commit();
            started = false;
            return cartResult;
        } catch (error) {
            if (started) await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    return { addBundle };
}

const database = {
    getConnection: (...args) => require('../config/db').getConnection(...args),
};
const service = createCartBundleService({
    db: database,
    cart: cartService,
    pricing: require('./pricingService'),
});

module.exports = {
    createCartBundleService,
    ...service,
};
