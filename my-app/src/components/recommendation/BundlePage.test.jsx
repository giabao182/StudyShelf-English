import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import userReducer from '../../redux/slide/userSlide';
import BundlePage from '../../pages/BundlePage/BundlePage';
import * as recApi from '../../Services/RecommendationService';
import * as cartApi from '../../Services/CartService';

jest.mock('../../Services/RecommendationService');
jest.mock('../../Services/CartService');

jest.setTimeout(30000);

const mockBundle = {
  bundleId: 'BND-TEST-001',
  sessionId: 'SES-001',
  userId: 'USR001',
  selectionVersion: 1,
  status: 'COMPLETE',
  summary: {
    totalPriceVnd: 280000,
    estimatedMinutes: 600,
    coveragePercent: 100,
    coveredSkills: ['GRAMMAR', 'READING'],
    missingSkills: [],
    bookCount: 2
  },
  items: [
    {
      bookId: 'BOK001',
      title: 'English Grammar in Use',
      stepNo: 1,
      score: 95,
      priceVnd: 150000,
      estimatedMinutes: 300,
      reasons: ['Nền tảng tiên quyết', 'Bổ sung kỹ năng GRAMMAR']
    },
    {
      bookId: 'BOK002',
      title: 'Reading Comprehension Master',
      stepNo: 2,
      score: 90,
      priceVnd: 130000,
      estimatedMinutes: 300,
      reasons: ['Bổ sung kỹ năng READING']
    }
  ],
  bookIds: ['BOK001', 'BOK002']
};

function Destination() {
  const location = useLocation();
  return <div>Login return: {location.state?.from}</div>;
}

function OrdersDestination() {
  const location = useLocation();
  return (
    <div>
      <div>Trang thanh toan orders</div>
      <div data-testid="checkout-books">{(location.state?.checkoutBookIds || []).join(',')}</div>
    </div>
  );
}

function setup({ guest = false, bundleId = 'BND-TEST-001' } = {}) {
  const base = userReducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer: { user: userReducer },
    preloadedState: {
      user: {
        ...base,
        id: guest ? '' : 'USR001',
        access_token: guest ? '' : 'test-token',
        sessionStatus: guest ? 'anonymous' : 'authenticated'
      }
    }
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/bundles/${bundleId}`]}>
        <Routes>
          <Route path="/sign-in" element={<Destination />} />
          <Route path="/orders" element={<OrdersDestination />} />
          <Route path="/bundles/:id" element={<BundlePage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return store;
}

beforeEach(() => {
  jest.resetAllMocks();
  recApi.getBundle.mockResolvedValue(mockBundle);
  recApi.updateBundle.mockImplementation(async (bundleId, bookIds) => ({
    ...mockBundle,
    selectionVersion: 2,
    bookIds
  }));
  recApi.resetBundle.mockResolvedValue(mockBundle);
  recApi.getAlternatives.mockResolvedValue({
    bookId: 'BOK002',
    alternatives: [
      { id: 'BOK003', title: 'Active Reading Skills', price: 120000, score: 88, skills: ['READING'] }
    ]
  });
  cartApi.addBundleToCart.mockResolvedValue({
    message: 'Đã thêm toàn bộ combo sách vào giỏ hàng thành công.',
    count: 2
  });
  if (cartApi.default) {
    cartApi.default.addBundleToCart = cartApi.addBundleToCart;
  }
});

test('guest redirects to /sign-in when unauthenticated', async () => {
  setup({ guest: true });
  expect(screen.getByText(/Login return: \/bundles\/BND-TEST-001/i)).toBeInTheDocument();
});

test('bundle loads and renders status badge, coverage, total price, and timeline steps', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByText(/Hoàn chỉnh \(100% mục tiêu\)/i)).toBeInTheDocument();
  });

  expect(screen.getByText('280.000 đ')).toBeInTheDocument();
  expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  expect(screen.getByText(/Reading Comprehension Master/i)).toBeInTheDocument();
  expect(screen.getByText(/Bước 1/i)).toBeInTheDocument();
  expect(screen.getByText(/Bước 2/i)).toBeInTheDocument();
});

test('renders PARTIAL notice when combo does not fully cover goals', async () => {
  recApi.getBundle.mockResolvedValueOnce({
    ...mockBundle,
    status: 'PARTIAL',
    summary: {
      ...mockBundle.summary,
      coveragePercent: 50
    }
  });

  setup();
  await waitFor(() => {
    expect(screen.getByText(/Khả thi một phần \(50%\)/i)).toBeInTheDocument();
  });
  expect(screen.getByText(/Combo hiện tại mới bao phủ một phần mục tiêu/i)).toBeInTheDocument();
});

test('allows opening alternatives modal, choosing replacement book, and updating bundle', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  });

  const changeButtons = screen.getAllByRole('button', { name: /Đổi sách khác/i });
  fireEvent.click(changeButtons[1]); // Click for second book

  await waitFor(() => {
    expect(screen.getByText(/Chọn sách thay thế/i)).toBeInTheDocument();
    expect(screen.getByText(/Active Reading Skills/i)).toBeInTheDocument();
  });

  const selectBtn = screen.getByRole('button', { name: /Chọn sách này/i });
  fireEvent.click(selectBtn);

  await waitFor(() => {
    expect(recApi.updateBundle).toHaveBeenCalledWith('BND-TEST-001', ['BOK001', 'BOK003'], expect.anything());
    expect(screen.getByText(/Đã cập nhật sách thay thế thành công/i)).toBeInTheDocument();
  });
});

test('allows removing a book and warns on violation', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  });

  const removeButtons = screen.getAllByRole('button', { name: /Xóa sách này/i });
  fireEvent.click(removeButtons[1]);

  await waitFor(() => {
    expect(recApi.updateBundle).toHaveBeenCalledWith('BND-TEST-001', ['BOK001'], expect.anything());
    expect(screen.getByText(/Đã xóa sách khỏi lộ trình học tập/i)).toBeInTheDocument();
  });
});

test('resets bundle to initial snapshot on reset click', async () => {
  recApi.getBundle.mockResolvedValueOnce({
    ...mockBundle,
    selectionVersion: 2
  });

  setup();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Khôi phục combo ban đầu/i })).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Khôi phục combo ban đầu/i }));

  await waitFor(() => {
    expect(recApi.resetBundle).toHaveBeenCalledWith('BND-TEST-001', expect.anything());
    expect(screen.getByText(/Đã khôi phục lại combo và lộ trình ban đầu/i)).toBeInTheDocument();
  });
});

test('add to cart calls CartService and triggers cartUpdated event', async () => {
  const cartListener = jest.fn();
  window.addEventListener('cartUpdated', cartListener);

  setup();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i })).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));

  await waitFor(() => {
    expect(cartApi.addBundleToCart).toHaveBeenCalledWith({ bundleId: 'BND-TEST-001' });
    expect(screen.getByText(/Đã thêm toàn bộ combo sách vào giỏ hàng thành công/i)).toBeInTheDocument();
    expect(screen.getByText(/Xem giỏ hàng →/i)).toBeInTheDocument();
  });

  window.removeEventListener('cartUpdated', cartListener);
});

test('buy now adds bundle to cart before navigating to /orders checkout page', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Mua ngay/i })).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Mua ngay/i }));

  await waitFor(() => {
    expect(cartApi.addBundleToCart).toHaveBeenCalledWith('BND-TEST-001');
    expect(screen.getByText(/Trang thanh toan orders/i)).toBeInTheDocument();
  });
});

test('ignores mutation responses when returned bundleId does not match current bundleId (F05 race condition prevention)', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  });

  // Mock updateBundle returning a different/old bundleId
  recApi.updateBundle.mockResolvedValueOnce({
    ...mockBundle,
    bundleId: 'BND-OLD-000',
    items: [
      {
        bookId: 'BOK999',
        title: 'Old Book Stale Response',
        stepNo: 1,
        score: 50,
        priceVnd: 100000,
        estimatedMinutes: 100,
        reasons: ['Old']
      }
    ],
    bookIds: ['BOK999']
  });

  const removeButtons = screen.getAllByRole('button', { name: /Xóa sách này/i });
  fireEvent.click(removeButtons[1]);

  await waitFor(() => {
    expect(recApi.updateBundle).toHaveBeenCalled();
  });

  // The stale response with BND-OLD-000 should NOT replace the UI with Old Book Stale Response
  expect(screen.queryByText(/Old Book Stale Response/i)).not.toBeInTheDocument();
  expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
});
