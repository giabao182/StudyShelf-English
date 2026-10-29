import httpClient from './httpClient';
import { toBook, listBooks, getAllProducts, updateBook, getCatalogTaxonomies } from './ProductService';
jest.mock('./httpClient', () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn() } }));
beforeEach(() => jest.clearAllMocks());
test('normalizes legacy catalog data once without fake learning data or reviews', () => {
    const row = { Book_ID: 'BOK001', Title: 'Grammar', Price: '180000.00', Stock_quantity: '3', Authors_List: 'Alex Reader | Linh Writer', Category_IDs: ['CAT001'] };
    const book = toBook(row);
    expect(book).toMatchObject({ id: 'BOK001', title: 'Grammar', priceVnd: 180000, stock: 3, authors: ['Alex Reader','Linh Writer'], learning: null });
    expect(book.rating).toBeUndefined(); expect(toBook({ ...row, Price: 'wrong' }).priceVnd).toBeNull();
    for (const Price of [null, undefined, '', ' ', false]) expect(toBook({ ...row, Price }).priceVnd).toBeNull();
});
test('uses shared client and preserves URL-sensitive filter strings as parameters', async () => {
    httpClient.get.mockResolvedValue({ data: [{ Book_ID: 'BOK001', Title: 'Grammar', Price: '0', Stock_quantity: 1 }] });
    const result = await listBooks({ search: 'Grammar & vocabulary', minPrice: 0, goal: '', sort: 'price_asc' });
    expect(httpClient.get).toHaveBeenCalledWith('/books', { params: { search: 'Grammar & vocabulary', minPrice: 0, sort: 'price_asc' } });
    expect(result[0].priceVnd).toBe(0);
});
test('retains original fields for legacy consumers and rejects malformed payloads', async () => {
    const rows = [{ Book_ID: 'BOK001', Price: '200000' }]; httpClient.get.mockResolvedValue({ data: rows });
    expect(await getAllProducts()).toBe(rows);
    httpClient.get.mockResolvedValue({ data: { success: true } });
    await expect(listBooks()).rejects.toThrow('Dữ liệu danh mục không hợp lệ');
});
test('admin updates do not invent a second endpoint', async () => {
    httpClient.put.mockResolvedValue({ data: { message: 'ok' } });
    await updateBook('BOK001', { title: 'New title' });
    expect(httpClient.put).toHaveBeenCalledWith('/books/BOK001', { title: 'New title' });
});

test('invalid rows cannot create undefined book links, unsafe stock or a fake free price', () => {
    for (const row of [null, [], {}, { Book_ID: '' }, { Book_ID: 1 }]) expect(() => toBook(row)).toThrow('Dữ liệu sách không hợp lệ');
    expect(toBook({ Book_ID: 'BOK001', priceVnd: null, Price: 200000 }).priceVnd).toBeNull();
    for (const stock of [true, Infinity, 1.5, -1, 'invalid']) expect(toBook({ Book_ID: 'BOK001', stock }).stock).toBe(0);
});

test('public taxonomy service uses canonical codes and removes inactive goals', async () => {
    const signal = new AbortController().signal;
    httpClient.get.mockResolvedValue({ data: {
        goals: [{ code: 'GENERAL', label: 'Nền tảng', isActive: true }, { code: 'TOEIC', label: 'TOEIC', isActive: false }],
        skills: [], levels: [], languages: [{ code: 'EN_VI', label: 'Song ngữ' }],
    } });
    const data = await getCatalogTaxonomies({ signal });
    expect(httpClient.get).toHaveBeenCalledWith('/learning/taxonomies', { signal });
    expect(data.goals.map(goal => goal.code)).toEqual(['GENERAL']);
    expect(data.languages[0].code).toBe('EN_VI');
    httpClient.get.mockResolvedValue({ data: { goals: [] } });
    await expect(getCatalogTaxonomies()).rejects.toThrow('Dữ liệu bộ lọc học tập không hợp lệ');
});
