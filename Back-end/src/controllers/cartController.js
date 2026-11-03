const cartModel = require('../models/cartModel');

exports.addItemToCart = async (req, res) => {
    const { bookId, quantity } = req.body;
    const userId = req.user.id;

    try {
        // 1. Lấy Cart_ID
        const cartId = await cartModel.getCartIdByUserId(userId);
        if (!cartId) {
            return res.status(404).json({ error: 'Cart not found.' });
        }

        // 2. Lấy giá thực tế của sách
        const realPrice = await cartModel.getBookPrice(bookId);
        if (!realPrice) {
            return res.status(404).json({ error: 'Sách không tồn tại.' });
        }

        // 3. Kiểm tra sản phẩm trong giỏ
        const existingItem = await cartModel.getCartItem(cartId, bookId);

        if (existingItem) {
            // Cập nhật số lượng
            const newQuantity = existingItem.Quantity + quantity;
            await cartModel.updateCartItemQuantity(existingItem.Cart_Item_ID, newQuantity);
            res.status(200).json({ message: 'Đã cập nhật số lượng trong giỏ.' });
        } else {
            // Thêm mới
            await cartModel.addNewCartItem(cartId, bookId, quantity, realPrice);
            res.status(201).json({ message: 'Đã thêm vào giỏ hàng thành công.' });
        }

    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ error: 'Lỗi server khi thêm vào giỏ.' });
    }
};

exports.getCartContents = async (req, res) => {
    const userId = req.user.id;

    try {
        // 1. Tìm Cart_ID
        const cartId = await cartModel.getCartIdByUserId(userId);
        if (!cartId) {
            return res.status(404).json({ error: 'Cart not found for this user.' });
        }

        // 2. Lấy danh sách items
        const items = await cartModel.getCartItems(cartId);

        if (items.length === 0) {
            return res.status(200).json({ message: 'Your cart is currently empty.', items: [] });
        }

        res.status(200).json(items);

    } catch (error) {
        console.error('Error fetching cart contents:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.removeItemFromCart = async (req, res) => {
    const itemId = req.params.itemId;
    const userId = req.user.id;

    try {
        // 1. Tìm Cart_ID của user
        const cartId = await cartModel.getCartIdByUserId(userId);
        if (!cartId) {
            return res.status(404).json({ error: 'User cart not found.' });
        }

        // 2. Kiểm tra bảo mật - Item có thuộc về Cart của user không
        const isOwner = await cartModel.checkCartItemOwnership(itemId, cartId);
        if (!isOwner) {
            return res.status(404).json({ error: 'Item not found in your cart.' });
        }

        // 3. Xóa item
        await cartModel.deleteCartItem(itemId);

        res.status(200).json({ message: 'Item successfully removed from cart.' });

    } catch (error) {
        console.error('Error removing item from cart:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};


/**
 * PHONG-18 & KHOI-09: Thêm toàn bộ sách trong combo vào giỏ hàng
 */
exports.addBundleToCart = async (req, res) => {
    const { bundleId, requestId } = req.body;
    const userId = req.user.id;

    if (!bundleId) {
        return res.status(400).json({ error: 'bundleId is required.' });
    }

    const bundleService = require('../services/bundleService');
    const db = require('../config/db');
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const bundle = await bundleService.loadBundleForUser(userId, bundleId, { connection });
        if (!bundle || !bundle.bookIds || !bundle.bookIds.length) {
            return res.status(404).json({ error: 'Combo sách không tồn tại hoặc không có sách.' });
        }

        let [buyerResult] = await connection.query('SELECT Cart_ID FROM Buyer WHERE User_ID = ?', [userId]);
        let cartId = buyerResult.length > 0 ? buyerResult[0].Cart_ID : null;

        if (!cartId) {
            const [cartInsert] = await connection.query('INSERT INTO Cart (Created_at) VALUES (NOW())');
            cartId = cartInsert.insertId;
            if (buyerResult.length > 0) {
                await connection.query('UPDATE Buyer SET Cart_ID = ? WHERE User_ID = ?', [cartId, userId]);
            } else {
                await connection.query('INSERT INTO Buyer (User_ID, Cart_ID) VALUES (?, ?)', [userId, cartId]);
            }
        }

        for (const bookId of bundle.bookIds) {
            const [[book]] = await connection.query('SELECT Price, Stock_quantity FROM Book WHERE Book_ID = ?', [bookId]);
            if (!book) continue;

            const [existing] = await connection.query(
                'SELECT Cart_Item_ID, Quantity FROM Cart_Item WHERE Cart_ID = ? AND Book_ID = ?',
                [cartId, bookId]
            );

            if (existing.length > 0) {
                await connection.query(
                    'UPDATE Cart_Item SET Quantity = Quantity + 1 WHERE Cart_Item_ID = ?',
                    [existing[0].Cart_Item_ID]
                );
            } else {
                await connection.query(
                    'INSERT INTO Cart_Item (Cart_ID, Book_ID, Quantity, Price, Added_date) VALUES (?, ?, 1, ?, NOW())',
                    [cartId, bookId, book.Price]
                );
            }
        }

        await connection.commit();
        res.status(200).json({
            message: 'Đã thêm toàn bộ combo sách vào giỏ hàng thành công.',
            count: bundle.bookIds.length,
            bundleId,
            requestId
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error adding bundle to cart:', error);
        res.status(error.status || 500).json({ error: error.message || 'Lỗi server khi thêm combo vào giỏ hàng.' });
    } finally {
        connection.release();
    }
};
