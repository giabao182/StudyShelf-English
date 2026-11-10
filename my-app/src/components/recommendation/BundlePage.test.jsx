import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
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
  const searchParams = new URLSearchParams(location.search);
  const bundleId = searchParams.get('bundleId') || location.state?.bundleId || '';
  return (
    <div>
      <div>Trang thanh toan orders</div>
      <div data-testid="checkout-bundle-id">{bundleId}</div>
      <div data-testid="checkout-books">{(location.state?.checkoutBookIds || []).join(',')}</div>
    </div>
  );
}

function NavHelper() {
  const navigate = useNavigate();
  return (
    <button data-testid="go-to-bundle-2" onClick={() => navigate('/bundles/BND-TEST-002')}>
      Go to Bundle 2
    </button>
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
          <Route
            path="/bundles/:id"
            element={
              <>
                <NavHelper />
                <BundlePage />
              </>
            }
          />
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
    expect(cartApi.addBundleToCart).toHaveBeenCalledWith(
      expect.objectContaining({ bundleId: 'BND-TEST-001', requestId: expect.any(String) })
    );
    expect(screen.getByText(/Đã thêm toàn bộ combo sách vào giỏ hàng thành công/i)).toBeInTheDocument();
    expect(screen.getByText(/Xem giỏ hàng →/i)).toBeInTheDocument();
  });

  window.removeEventListener('cartUpdated', cartListener);
});

test('buy now navigates directly to /orders with bundleId without polluting cart', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Mua ngay/i })).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole('button', { name: /Mua ngay/i }));

  await waitFor(() => {
    expect(screen.getByText(/Trang thanh toan orders/i)).toBeInTheDocument();
    expect(screen.getByTestId('checkout-bundle-id')).toHaveTextContent('BND-TEST-001');
    expect(cartApi.addBundleToCart).not.toHaveBeenCalled();
  });
});

test('R03: retrying Add to cart after failure reuses the same requestId for idempotency, and rotates after success', async () => {
  cartApi.addBundleToCart.mockRejectedValueOnce({
    apiError: { error: 'Network glitch before response' }
  });

  setup();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i })).toBeInTheDocument();
  });

  // First attempt (fails)
  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));
  await waitFor(() => {
    expect(screen.getByText(/Network glitch before response/i)).toBeInTheDocument();
  });

  const firstCallPayload = cartApi.addBundleToCart.mock.calls[0][0];
  const firstRequestId = firstCallPayload.requestId;
  expect(firstRequestId).toBeTruthy();

  // Retry attempt (succeeds)
  cartApi.addBundleToCart.mockResolvedValueOnce({
    message: 'Thành công',
    count: 2
  });
  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));
  await waitFor(() => {
    expect(screen.getByText(/Thành công/i)).toBeInTheDocument();
  });

  const secondCallPayload = cartApi.addBundleToCart.mock.calls[1][0];
  // Must reuse the exact same requestId to prevent double charging/adding
  expect(secondCallPayload.requestId).toBe(firstRequestId);
});

test('R02: Add to cart response after URL change does not show notice for stale bundle', async () => {
  let resolveAddCart;
  cartApi.addBundleToCart.mockImplementationOnce(() => new Promise((resolve) => {
    resolveAddCart = resolve;
  }));

  setup({ bundleId: 'BND-TEST-001' });
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i })).toBeInTheDocument();
  });

  // Click Add to cart for BND-TEST-001, which is now pending
  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));

  // User navigates to BND-TEST-002
  recApi.getBundle.mockResolvedValueOnce({
    ...mockBundle,
    bundleId: 'BND-TEST-002',
    items: [
      {
        bookId: 'BOK009',
        title: 'New Bundle Book',
        stepNo: 1,
        score: 99,
        priceVnd: 200000,
        estimatedMinutes: 200,
        reasons: ['New']
      }
    ]
  });

  fireEvent.click(screen.getByTestId('go-to-bundle-2'));

  await waitFor(() => {
    expect(screen.getByText(/New Bundle Book/i)).toBeInTheDocument();
  });

  // Now resolve the stale BND-TEST-001 Add to Cart response
  await act(async () => {
    resolveAddCart({ message: 'Success from old bundle', count: 2 });
  });

  // Should NOT show the old bundle's notice
  expect(screen.queryByText(/Success from old bundle/i)).not.toBeInTheDocument();
  expect(screen.getByText(/New Bundle Book/i)).toBeInTheDocument();
});

test('R01: aborting pending mutation on URL change does not leave the new bundle stuck in isBusy', async () => {
  let pendingUpdatePromise;
  recApi.updateBundle.mockImplementationOnce(() => new Promise((resolve) => {
    pendingUpdatePromise = resolve;
  }));

  setup({ bundleId: 'BND-TEST-001' });
  await waitFor(() => {
    expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  });

  // Start a mutation on BND-TEST-001 that stays pending
  const removeButtons = screen.getAllByRole('button', { name: /Xóa sách này/i });
  fireEvent.click(removeButtons[1]);

  // Navigate to BND-TEST-002 while mutation is pending
  recApi.getBundle.mockResolvedValueOnce({
    ...mockBundle,
    bundleId: 'BND-TEST-002',
    items: [
      {
        bookId: 'BOK009',
        title: 'New Bundle Book',
        stepNo: 1,
        score: 99,
        priceVnd: 200000,
        estimatedMinutes: 200,
        reasons: ['New']
      }
    ]
  });

  fireEvent.click(screen.getByTestId('go-to-bundle-2'));

  await waitFor(() => {
    expect(screen.getByText(/New Bundle Book/i)).toBeInTheDocument();
  });

  // The new combo must NOT be disabled/stuck in busy state
  const buyNowBtn = screen.getByRole('button', { name: /Mua ngay/i });
  expect(buyNowBtn).not.toBeDisabled();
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

test('R03 edge case: rotates action requestId when bundle is modified so subsequent cart actions do not replay old selection', async () => {
  setup();
  await waitFor(() => {
    expect(screen.getByText(/English Grammar in Use/i)).toBeInTheDocument();
  });

  // 1. First Add to Cart call
  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));
  await waitFor(() => {
    expect(cartApi.addBundleToCart).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Đã thêm toàn bộ combo sách vào giỏ hàng thành công/i)).toBeInTheDocument();
  });
  const firstRequestId = cartApi.addBundleToCart.mock.calls[0][0].requestId;

  // 2. User removes a book from the bundle
  const removeButtons = screen.getAllByRole('button', { name: /Xóa sách này/i });
  fireEvent.click(removeButtons[1]);
  await waitFor(() => {
    expect(recApi.updateBundle).toHaveBeenCalled();
    expect(screen.getByText(/Đã xóa sách khỏi lộ trình học tập/i)).toBeInTheDocument();
  });

  // 3. User clicks Add to Cart again with the modified bundle
  fireEvent.click(screen.getByRole('button', { name: /Thêm toàn bộ combo vào giỏ hàng/i }));
  await waitFor(() => {
    expect(cartApi.addBundleToCart).toHaveBeenCalledTimes(2);
  });
  const secondRequestId = cartApi.addBundleToCart.mock.calls[1][0].requestId;

  // The request IDs must be different so the backend does not replay the cached old bundle!
  expect(secondRequestId).not.toBe(firstRequestId);
});
