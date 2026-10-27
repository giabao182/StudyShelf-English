import httpClient from './httpClient';

const array = value => Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\s*\|\s*|,\s*/).filter(Boolean) : [];
export const toBook = row => {
    const rawPrice = row.priceVnd ?? row.Price;
    const price = ['string', 'number'].includes(typeof rawPrice) && String(rawPrice).trim() !== '' ? Number(rawPrice) : NaN;
    return {
        id: String(row.id ?? row.Book_ID), title: row.title ?? row.Title ?? 'Sách chưa có tên',
        isbn: row.isbn ?? row.ISBN ?? '', priceVnd: Number.isSafeInteger(price) && price >= 0 ? price : null,
        stock: Math.max(0, Number(row.stock ?? row.Stock_quantity) || 0),
        coverUrl: row.coverUrl ?? row.Cover_URL ?? '',
        authors: array(row.authors ?? row.Authors ?? row.Authors_List),
        authorIds: array(row.authorIds ?? row.Author_IDs),
        categories: array(row.categories ?? row.Categories), categoryIds: array(row.categoryIds ?? row.Category_IDs),
        description: row.description ?? row.Description ?? row.Collection_Description ?? '',
        publisher: row.publisher ?? row.Publisher_Name ?? '', collection: row.collection ?? row.Collection_Name ?? '',
        publicationDate: row.publicationDate ?? (row.Publication_date ? String(row.Publication_date).slice(0, 10) : null),
        status: row.status ?? row.Status ?? 'active', learning: row.learning ?? row.Learning_Metadata ?? null,
        raw: row,
    };
};
const listPayload = data => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    throw new Error('Dữ liệu danh mục không hợp lệ.');
};
export const listBooks = async (filters = {}, config = {}) => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined && value !== null));
    const { data } = await httpClient.get('/books', { ...config, params });
    return listPayload(data).map(toBook);
};
// Legacy consumers still receive the original field names during migration.
export const getAllProducts = async () => listPayload((await httpClient.get('/books')).data);
export const getBook = async (id, config = {}) => toBook((await httpClient.get(`/books/${encodeURIComponent(id)}`, config)).data);
export const getCapabilities = async () => (await httpClient.get('/books/capabilities')).data;
export const listAdminBooks = async () => listPayload((await httpClient.get('/books/admin')).data).map(toBook);
export const getAdminBook = async id => toBook((await httpClient.get(`/books/admin/${encodeURIComponent(id)}`)).data);
export const getAdminOptions = async () => (await httpClient.get('/books/admin/options')).data;
export const createBook = async payload => (await httpClient.post('/books', payload)).data;
export const updateBook = async (id, payload) => (await httpClient.put(`/books/${encodeURIComponent(id)}`, payload)).data;
export const archiveBook = async id => (await httpClient.delete(`/books/${encodeURIComponent(id)}`)).data;
export const adjustStock = async (id, payload) => (await httpClient.patch(`/books/${encodeURIComponent(id)}/stock`, payload)).data;
