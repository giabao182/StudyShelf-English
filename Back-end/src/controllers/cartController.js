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