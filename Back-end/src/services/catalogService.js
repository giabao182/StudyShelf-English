const SORTS = {
    newest: 'B.Book_ID DESC', price_asc: 'B.Price ASC, B.Book_ID ASC',
    price_desc: 'B.Price DESC, B.Book_ID ASC', title: 'B.Title ASC, B.Book_ID ASC',
};
const LEARNING_FILTERS = ['goal', 'skill', 'level', 'language'];
function catalogError(code, message, status = 400) {
    return Object.assign(new Error(message), { code, status });
}
function text(value, name, max = 255) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw catalogError('INVALID_INPUT', `${name} không hợp lệ.`);
    return value.trim();
}
function integer(value, name) {
    if (!['number', 'string'].includes(typeof value) || String(value).trim() === '') throw catalogError('INVALID_INPUT', `${name} phải là số nguyên không âm.`);
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < 0 || n > 99999999) throw catalogError('INVALID_INPUT', `${name} phải là số nguyên không âm.`);
    return n;
}
function ids(value, name, required = false) {
    if (!Array.isArray(value) || value.length > 50 || (required && !value.length)) throw catalogError('INVALID_INPUT', `${name} phải là danh sách hợp lệ.`);
    return [...new Set(value.map(id => text(id, name, 50)))];
}
function parseFilters(query = {}) {
    const result = { sort: 'newest' };
    for (const key of ['search', ...LEARNING_FILTERS, 'category']) {
        if (query[key] !== undefined && query[key] !== '') result[key] = text(query[key], key, 200);
    }
    for (const key of ['minPrice', 'maxPrice']) {
        if (query[key] !== undefined && query[key] !== '') result[key] = integer(query[key], key);
    }
    if (result.minPrice !== undefined && result.maxPrice !== undefined && result.minPrice > result.maxPrice) throw catalogError('INVALID_INPUT', 'Giá tối thiểu không được lớn hơn giá tối đa.');
    if (query.sort !== undefined) {
        if (typeof query.sort !== 'string' || !Object.hasOwn(SORTS, query.sort)) throw catalogError('INVALID_INPUT', 'Cách sắp xếp không hợp lệ.');
        result.sort = query.sort;
    }
    if (query.inStock !== undefined && query.inStock !== '') {
        if (!['true', 'false'].includes(query.inStock)) throw catalogError('INVALID_INPUT', 'inStock không hợp lệ.');
        result.inStock = query.inStock === 'true';
    }
    for (const key of LEARNING_FILTERS) {
        if (result[key] && !/^[A-Z][A-Z0-9_]{0,49}$/.test(result[key])) throw catalogError('INVALID_INPUT', `${key} không hợp lệ.`);
    }
    return result;
}
function validateBook(input, creating = false) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw catalogError('INVALID_INPUT', 'Thông tin sách không hợp lệ.');
    const result = {};
    for (const key of ['title', 'isbn']) {
        if (creating || input[key] !== undefined) result[key] = text(input[key], key, key === 'isbn' ? 20 : 255);
    }
    for (const key of ['pid', 'cid']) {
        if (input[key] !== undefined) result[key] = input[key] === null || input[key] === '' ? null : text(input[key], key, 10);
    }
    if (creating || input.price !== undefined) result.price = integer(input.price, 'Giá');
    if (creating) result.stock_quantity = integer(input.stock_quantity ?? 0, 'Tồn kho');
    else if (input.stock_quantity !== undefined) throw catalogError('STOCK_UPDATE_REQUIRED', 'Điều chỉnh tồn kho bằng thao tác riêng để giữ đúng giao dịch.', 409);
    if (input.description !== undefined) {
        if (typeof input.description !== 'string' || input.description.length > 20000) throw catalogError('INVALID_INPUT', 'Mô tả không hợp lệ.');
        result.description = input.description.trim();
    }
    if (input.status !== undefined) {
        if (!['active', 'hidden'].includes(input.status)) throw catalogError('INVALID_INPUT', 'Trạng thái sách không hợp lệ.');
        result.status = input.status;
    }
    if (input.cover_url !== undefined) {
        const cover = input.cover_url;
        if (typeof cover !== 'string' || cover.length > 255 || (cover && !/^https?:\/\/[^\s]+$/i.test(cover) && !/^\/(?!\/)[^\s]*$/.test(cover))) throw catalogError('INVALID_INPUT', 'Ảnh bìa phải là URL http(s) hoặc đường dẫn nội bộ.');
        result.cover_url = cover || null;
    }
    if (input.publication_date !== undefined) {
        const date = input.publication_date;
        if (date !== null && date !== '' && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) throw catalogError('INVALID_INPUT', 'Ngày xuất bản không hợp lệ.');
        result.publication_date = date || null;
    }
    if (creating || input.authors !== undefined) result.authors = ids(input.authors, 'Tác giả', true);
    if (input.categories !== undefined) result.categories = ids(input.categories, 'Danh mục');
    if (!Object.keys(result).length) throw catalogError('INVALID_INPUT', 'Không có thông tin cần cập nhật.');
    return result;
}
function createCatalogService({ db, metadataReader = null, taxonomyReader = null, adjustStock = null }) {
    async function attach(rows) {
        if (!rows.length) return rows;
        const bookIds = rows.map(row => row.Book_ID);
        const placeholders = bookIds.map(() => '?').join(',');
        const [authors] = await db.query(`SELECT BA.Book_ID, A.Author_ID, CONCAT(A.First_name, ' ', A.Last_name) AS Name FROM Book_Author BA JOIN Author A ON A.Author_ID = BA.Author_ID WHERE BA.Book_ID IN (${placeholders}) ORDER BY A.Author_ID`, bookIds);
        const [categories] = await db.query(`SELECT BC.Book_ID, C.Category_ID, C.Name FROM Book_Category BC JOIN Category C ON C.Category_ID = BC.Category_ID WHERE BC.Book_ID IN (${placeholders}) ORDER BY C.Category_ID`, bookIds);
        // A pool is not a transaction connection. Let the metadata model own its read snapshot.
        const metadata = metadataReader ? await metadataReader(bookIds) : null;
        return rows.map(row => {
            const people = authors.filter(a => a.Book_ID === row.Book_ID);
            const cats = categories.filter(c => c.Book_ID === row.Book_ID);
            return { ...row, Price: Number(row.Price), Stock_quantity: Number(row.Stock_quantity),
                Publication_date: row.Publication_date instanceof Date ? `${row.Publication_date.getFullYear()}-${String(row.Publication_date.getMonth() + 1).padStart(2, '0')}-${String(row.Publication_date.getDate()).padStart(2, '0')}` : row.Publication_date,
                Authors: people.map(a => a.Name), Author_IDs: people.map(a => a.Author_ID), Authors_List: people.map(a => a.Name).join(' | '),
                Categories: cats.map(c => c.Name), Category_IDs: cats.map(c => c.Category_ID),
                learning: metadata instanceof Map ? metadata.get(row.Book_ID) ?? null : metadata?.[row.Book_ID] ?? null };
        });
    }
    async function list(query = {}, { admin = false, bookId } = {}) {
        const filters = parseFilters(query);
        let levelRanks;
        if (LEARNING_FILTERS.some(key => filters[key]) && (!metadataReader || !taxonomyReader)) throw catalogError('LEARNING_METADATA_UNAVAILABLE', 'Bộ lọc học tập đang được cập nhật. Bạn có thể tìm theo tên và giá.', 503);
        if (LEARNING_FILTERS.some(key => filters[key])) {
            const taxonomy = await taxonomyReader();
            for (const [key, group] of [['goal', 'goals'], ['skill', 'skills'], ['level', 'levels'], ['language', 'languages']]) {
                if (!filters[key]) continue;
                if (!Array.isArray(taxonomy?.[group])) throw catalogError('LEARNING_TAXONOMY_UNAVAILABLE', 'Bộ lọc học tập chưa sẵn sàng. Bạn có thể tìm theo tên và giá.', 503);
                if (!taxonomy[group].some(item => item.code === filters[key] && (key !== 'goal' || item.isActive === true))) {
                    throw catalogError('INVALID_INPUT', `Lựa chọn ${key} hiện chưa khả dụng. Bạn vui lòng chọn lại bộ lọc.`);
                }
            }
            if (filters.level) {
                if (taxonomy.levels.some(item => typeof item.rank !== 'number' || !Number.isFinite(item.rank))) throw catalogError('LEARNING_TAXONOMY_UNAVAILABLE', 'Thứ tự trình độ chưa sẵn sàng.', 503);
                levelRanks = new Map(taxonomy.levels.map(item => [item.code, item.rank]));
            }
        }
        const where = admin ? ['1=1'] : ["B.Status = 'active'"];
        const params = [];
        if (bookId) { where.push('B.Book_ID = ?'); params.push(bookId); }
        if (filters.search) {
            const keyword = `%${filters.search.replace(/[!%_]/g, '!$&')}%`;
            where.push(`(B.Title LIKE ? ESCAPE '!' OR B.ISBN LIKE ? ESCAPE '!' OR EXISTS (SELECT 1 FROM Book_Author BA JOIN Author A ON A.Author_ID = BA.Author_ID WHERE BA.Book_ID = B.Book_ID AND CONCAT(A.First_name, ' ', A.Last_name) LIKE ? ESCAPE '!') OR EXISTS (SELECT 1 FROM Book_Category BC JOIN Category Cat ON BC.Category_ID = Cat.Category_ID WHERE BC.Book_ID = B.Book_ID AND Cat.Name LIKE ? ESCAPE '!'))`);
            params.push(keyword, keyword, keyword, keyword);
        }
        for (const [key, op] of [['minPrice', '>='], ['maxPrice', '<=']]) {
            if (filters[key] !== undefined) { where.push(`B.Price ${op} ?`); params.push(filters[key]); }
        }
        if (filters.inStock) where.push('B.Stock_quantity > 0');
        if (filters.category) { where.push('EXISTS (SELECT 1 FROM Book_Category BC WHERE BC.Book_ID = B.Book_ID AND BC.Category_ID = ?)'); params.push(filters.category); }
        const [rows] = await db.query(`SELECT B.*, P.Name AS Publisher_Name, C.Name AS Collection_Name, C.Description AS Collection_Description FROM Book B LEFT JOIN Publisher P ON P.Publisher_ID = B.PID LEFT JOIN Collection C ON C.Collection_ID = B.CID WHERE ${where.join(' AND ')} ORDER BY ${SORTS[filters.sort]}`, params);
        return (await attach(rows)).filter(row => {
            const m = row.learning;
            return (!filters.goal || m?.goals?.includes(filters.goal)) && (!filters.skill || m?.skills?.includes(filters.skill))
                && (!filters.language || m?.language === filters.language)
                && (!filters.level || (m && levelRanks.has(m.levelMin) && levelRanks.has(m.levelMax) && levelRanks.get(filters.level) >= levelRanks.get(m.levelMin) && levelRanks.get(filters.level) <= levelRanks.get(m.levelMax)));
        });
    }
    async function get(bookId, options = {}) {
        const books = await list({}, { ...options, bookId: text(bookId, 'Mã sách', 10) });
        if (!books.length) throw catalogError('BOOK_NOT_FOUND', 'Không tìm thấy sách.', 404);
        return books[0];
    }
    async function transaction(work) {
        const connection = await db.getConnection();
        try { await connection.beginTransaction(); const result = await work(connection); await connection.commit(); return result; }
        catch (error) { await connection.rollback(); throw error; }
        finally { connection.release(); }
    }
    async function relations(connection, bookId, values) {
        for (const [key, table, column] of [['authors', 'Book_Author', 'Author_ID'], ['categories', 'Book_Category', 'Category_ID']]) {
            if (values[key] === undefined) continue;
            await connection.query(`DELETE FROM ${table} WHERE Book_ID = ?`, [bookId]);
            for (const id of values[key]) await connection.query(`INSERT INTO ${table} (Book_ID, ${column}) VALUES (?, ?)`, [bookId, id]);
        }
    }
    async function create(input) {
        const values = validateBook(input, true);
        return transaction(async connection => {
            await connection.query('INSERT INTO Book (Title, ISBN, Price, Stock_quantity, PID, CID, Cover_URL, Publication_date, Description, Status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [values.title, values.isbn, values.price, values.stock_quantity, values.pid ?? null, values.cid ?? null, values.cover_url ?? null, values.publication_date ?? null, values.description ?? '', values.status ?? 'active']);
            const [[book]] = await connection.query('SELECT Book_ID FROM Book WHERE ISBN = ?', [values.isbn]);
            await relations(connection, book.Book_ID, values);
            return { bookId: book.Book_ID, message: 'Đã tạo sách.' };
        });
    }
    async function update(bookId, input) {
        text(bookId, 'Mã sách', 10);
        const values = validateBook(input);
        return transaction(async connection => {
            const [[existing]] = await connection.query('SELECT Book_ID FROM Book WHERE Book_ID = ? FOR UPDATE', [bookId]);
            if (!existing) throw catalogError('BOOK_NOT_FOUND', 'Không tìm thấy sách.', 404);
            const columns = { title: 'Title', isbn: 'ISBN', price: 'Price', pid: 'PID', cid: 'CID', cover_url: 'Cover_URL', publication_date: 'Publication_date', description: 'Description', status: 'Status' };
            const keys = Object.keys(values).filter(key => columns[key]);
            if (keys.length) await connection.query(`UPDATE Book SET ${keys.map(key => `${columns[key]} = ?`).join(', ')} WHERE Book_ID = ?`, [...keys.map(key => values[key]), bookId]);
            await relations(connection, bookId, values);
            return { bookId, message: 'Đã cập nhật sách.' };
        });
    }
    const archive = bookId => update(bookId, { status: 'hidden' });
    async function stock(bookId, input) {
        if (!adjustStock) throw catalogError('STOCK_ADJUSTMENT_UNAVAILABLE', 'Điều chỉnh tồn kho hiện chưa sẵn sàng.', 503);
        if (!['number', 'string'].includes(typeof input?.delta) || String(input.delta).trim() === '') throw catalogError('INVALID_INPUT', 'Số lượng điều chỉnh không hợp lệ.');
        const delta = Number(input.delta);
        if (!Number.isSafeInteger(delta) || delta === 0 || Math.abs(delta) > 99999999) throw catalogError('INVALID_INPUT', 'Số lượng điều chỉnh không hợp lệ.');
        const reason = text(input.reason, 'Lý do', 255);
        return transaction(async connection => { await adjustStock(text(bookId, 'Mã sách', 10), delta, { connection, reason }); return { bookId, message: 'Đã điều chỉnh tồn kho.' }; });
    }
    async function options() {
        const [authors] = await db.query('SELECT Author_ID, First_name, Last_name FROM Author ORDER BY First_name, Author_ID');
        const [publishers] = await db.query('SELECT Publisher_ID, Name FROM Publisher ORDER BY Name');
        const [collections] = await db.query('SELECT Collection_ID, Name FROM Collection ORDER BY Name');
        const [categories] = await db.query('SELECT Category_ID, Name FROM Category ORDER BY Name');
        return { authors, publishers, collections, categories };
    }
    return { list, get, create, update, archive, stock, options, capabilities: () => ({ learningMetadata: Boolean(metadataReader && taxonomyReader), stockAdjustment: Boolean(adjustStock) }) };
}
module.exports = { createCatalogService, parseFilters, validateBook, catalogError };
