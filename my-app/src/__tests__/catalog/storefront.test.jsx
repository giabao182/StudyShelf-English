import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import ProductsPage from '../../pages/ProductsPage/ProductsPage';
import ProductDetailComponent from '../../hooks/components/ProductDetailComponent/ProductDetailComponent';
import HeaderComponent from '../../hooks/components/HeaderComponents/HeaderComponent';
import * as products from '../../Services/ProductService';
import { addStorefrontBook } from '../../Services/storefrontBridge';
import httpClient from '../../Services/httpClient';

jest.mock('../../Services/ProductService', () => ({ listBooks: jest.fn(), getBook: jest.fn(), getCapabilities: jest.fn() }));
jest.mock('../../Services/storefrontBridge', () => ({ addStorefrontBook: jest.fn() }));
jest.mock('../../Services/httpClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../hooks/components/ReviewSection/ReviewSection', () => () => <div>Đánh giá sách</div>);
jest.mock('../../context/AuthContext', () => ({ useUser: () => ({ logout: jest.fn() }) }));
let mockUser;
jest.mock('react-redux', () => ({ useSelector: fn => fn({ user: mockUser }), useDispatch: () => jest.fn() }));

const book = { id: 'BOK001', title: 'Grammar & words', isbn: '9780000000001', priceVnd: 180000, stock: 3, coverUrl: '', authors: ['Alex Reader'], categories: ['English'], description: 'A useful guide.', publisher: 'Publisher', learning: null };
let clients = [];
function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}{location.search}</output>; }
function mount(ui, path = '/products') {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } }); clients.push(client);
    return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{ui}<Location /></MemoryRouter></QueryClientProvider>);
}
beforeAll(() => {
    window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} }));
});
beforeEach(() => {
    jest.clearAllMocks(); mockUser = { access_token: 'test-token', id: 'USR001', name: 'reader' };
    httpClient.post.mockResolvedValue({ data: {} });
    httpClient.get.mockResolvedValue({ data: [] });
    products.listBooks.mockResolvedValue([book]); products.getBook.mockResolvedValue(book); products.getCapabilities.mockResolvedValue({ learningMetadata: false }); addStorefrontBook.mockResolvedValue({});
});
afterEach(() => { cleanup(); clients.forEach(client => client.clear()); clients = []; });

test('catalog restores filters from URL and keeps them while sorting', async () => {
    mount(<ProductsPage />, '/products?search=Grammar&minPrice=100000');
    await screen.findByRole('heading', { name: 'Grammar & words' });
    expect(screen.getByLabelText('Từ khóa')).toHaveValue('Grammar');
    expect(screen.getByLabelText('Giá tối thiểu')).toHaveValue(100000);
    expect(screen.getByLabelText('Mục tiêu')).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Sắp xếp sách'), { target: { value: 'price_asc' } });
    await waitFor(() => expect(products.listBooks).toHaveBeenLastCalledWith({ search: 'Grammar', minPrice: '100000', sort: 'price_asc' }, expect.any(Object)));
    expect(screen.getByTestId('location')).toHaveTextContent('minPrice=100000');
});
test('catalog paginates actual books and can reset filters after an empty result', async () => {
    products.listBooks.mockResolvedValue(Array.from({ length: 13 }, (_, i) => ({ ...book, id: `BOOK${i}`, title: `Book ${i}` })));
    mount(<ProductsPage />, '/products?search=Book');
    await screen.findByRole('heading', { name: 'Book 0' });
    fireEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(await screen.findByRole('heading', { name: 'Book 12' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Book 0' })).not.toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('search=Book&page=2');
    await waitFor(() => expect(httpClient.post).toHaveBeenCalledWith('/history/search', { searchQuery: 'Book', resultCount: 13 }));
    expect(httpClient.post.mock.calls.filter(([url]) => url === '/history/search')).toHaveLength(1);
});
test('catalog reports an API error with a retry action instead of an empty list', async () => {
    products.listBooks.mockRejectedValue(Object.assign(new Error('offline'), { response: { data: { error: 'Catalog unavailable' } } }));
    mount(<ProductsPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Catalog unavailable');
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
});
test('detail prevents invalid quantity and adds the selected quantity through the bridge', async () => {
    mount(<ProductDetailComponent idProduct="BOK001" />, '/product-details/BOK001');
    await screen.findByRole('heading', { level: 1, name: book.title });
    const qty = screen.getByRole('spinbutton', { name: 'Số lượng sách' });
    fireEvent.change(qty, { target: { value: '4' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Thêm vào giỏ hàng' }).closest('form'));
    expect(addStorefrontBook).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Chọn số lượng hợp lệ');
    fireEvent.change(qty, { target: { value: '2' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Thêm vào giỏ hàng' }).closest('form'));
    await waitFor(() => expect(addStorefrontBook).toHaveBeenCalledWith({ bookId: 'BOK001', quantity: 2 }));
    expect(await screen.findByRole('link', { name: 'Xem giỏ hàng' })).toHaveAttribute('href', '/cart');
});
test('out-of-stock detail disables purchasing and does not fabricate learning metadata', async () => {
    products.getBook.mockResolvedValue({ ...book, stock: 0 });
    mount(<ProductDetailComponent idProduct="BOK001" />);
    expect(await screen.findByRole('button', { name: 'Tạm hết hàng' })).toBeDisabled();
    expect(screen.getByText('Thông tin học tập đang cập nhật')).toBeInTheDocument();
});
test('header search encodes special characters and uses real account state', async () => {
    mockUser = {};
    mount(<HeaderComponent />, '/');
    fireEvent.change(screen.getByLabelText('Tìm sách, tác giả hoặc ISBN'), { target: { value: 'Grammar & words' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(screen.getByTestId('location')).toHaveTextContent('/products?search=Grammar+%26+words');
    expect(screen.getByRole('link', { name: /Đăng nhập/ })).toHaveAttribute('href', '/sign-in');
});
