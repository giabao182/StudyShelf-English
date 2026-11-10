import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CartPage from './CartPage';
import CartService from '../../Services/CartService';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

jest.setTimeout(20000);

jest.mock('../../Services/CartService', () => ({
    __esModule: true,
    default: {
        getCart: jest.fn(),
        setQuantity: jest.fn(),
        removeItem: jest.fn(),
    },
}));
jest.mock('react-redux', () => ({ useSelector: jest.fn() }));
jest.mock('react-router-dom', () => ({ useNavigate: jest.fn() }));

const initialCart = {
    items: [{
        itemId: 'CI001',
        bookId: 'BOK001',
        title: 'Book One',
        priceVnd: 120000,
        quantity: 1,
        lineTotalVnd: 120000,
        stock: 3,
        sourceBundleId: null,
    }],
    subtotalVnd: 120000,
};

describe('CartPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useSelector.mockReturnValue({ access_token: 'token' });
        useNavigate.mockReturnValue(jest.fn());
        CartService.getCart.mockResolvedValue(initialCart);
    });

    it('shows server subtotal and persists an absolute quantity change', async () => {
        CartService.setQuantity.mockResolvedValue({
            ...initialCart,
            items: [{ ...initialCart.items[0], quantity: 2, lineTotalVnd: 240000 }],
            subtotalVnd: 240000,
        });
        render(<CartPage />);

        expect(await screen.findByText('Book One')).toBeInTheDocument();
        expect(screen.getAllByText('120.000 đ')).toHaveLength(3);
        fireEvent.click(screen.getByRole('button', { name: 'Tăng số lượng Book One' }));

        await waitFor(() => {
            expect(CartService.setQuantity).toHaveBeenCalledWith({ itemId: 'CI001', quantity: 2 });
        });
    });

    it('reports load failures instead of silently showing an empty cart', async () => {
        CartService.getCart.mockRejectedValue({
            apiError: { error: 'Cart unavailable' },
        });
        render(<CartPage />);

        expect(await screen.findByText('Cart unavailable')).toBeInTheDocument();
        expect(screen.queryByText('Giỏ hàng đang trống')).not.toBeInTheDocument();
    });
});
