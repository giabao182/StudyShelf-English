import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from 'antd';
import * as catalog from '../../../Services/ProductService';
import { Price, RequestState } from '../../../components/ui/Storefront';
import ReferenceManager from './ReferenceManager';

const emptyOptions = { authors: [], publishers: [], collections: [], categories: [] };

export default function AdminProduct() {
    const cache = useQueryClient();
    const books = useQuery({ queryKey: ['admin-catalog'], queryFn: catalog.listAdminBooks, retry: false });
    const options = useQuery({ queryKey: ['admin-catalog-options'], queryFn: catalog.getAdminOptions, retry: false });
    const capabilities = useQuery({ queryKey: ['catalog-capabilities'], queryFn: catalog.getCapabilities, retry: false });
    const [editing, setEditing] = useState(undefined);
    const [stockBook, setStockBook] = useState(null);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);
    const [search, setSearch] = useState('');
    const invalidate = () => Promise.all([
        cache.invalidateQueries({ queryKey: ['admin-catalog'] }),
        cache.invalidateQueries({ queryKey: ['catalog'] }),
        cache.invalidateQueries({ queryKey: ['catalog-book'] }),
    ]);

    const save = async event => {
        event.preventDefault();
        setSaving(true);
        setNotice(null);
        const fields = new FormData(event.currentTarget);
        const payload = {
            title: fields.get('title').trim(),
            isbn: fields.get('isbn').trim(),
            price: Number(fields.get('price')),
            description: fields.get('description'),
            cover_url: fields.get('cover_url').trim(),
            pid: fields.get('pid') || null,
            cid: fields.get('cid') || null,
            publication_date: fields.get('publication_date') || null,
            authors: fields.getAll('authors'),
            categories: fields.getAll('categories'),
            status: fields.get('status'),
        };
        if (!editing) payload.stock_quantity = Number(fields.get('stock_quantity'));
        if (!payload.authors.length) {
            setNotice({ error: true, text: 'Chọn ít nhất một tác giả.' });
            setSaving(false);
            return;
        }
        try {
            if (editing) await catalog.updateBook(editing.id, payload);
            else await catalog.createBook(payload);
            setEditing(undefined);
            await invalidate();
            setNotice({ text: 'Đã lưu sách.' });
        } catch (error) {
            setNotice({ error: true, text: error.response?.data?.error || 'Chưa lưu được sách.' });
        } finally {
            setSaving(false);
        }
    };

    const changeVisibility = book => Modal.confirm({
        title: book.status === 'active' ? 'Ẩn sách khỏi cửa hàng?' : 'Hiển thị lại sách?',
        content: 'Lịch sử đơn hàng và dữ liệu liên quan được giữ nguyên.',
        okText: 'Xác nhận',
        cancelText: 'Quay lại',
        onOk: async () => {
            try {
                if (book.status === 'active') await catalog.archiveBook(book.id);
                else await catalog.updateBook(book.id, { status: 'active' });
                await invalidate();
            } catch (error) {
                setNotice({ error: true, text: error.response?.data?.error || 'Chưa thay đổi được trạng thái.' });
            }
        },
    });

    const saveStock = async event => {
        event.preventDefault();
        setSaving(true);
        setNotice(null);
        const values = new FormData(event.currentTarget);
        try {
            await catalog.adjustStock(stockBook.id, {
                delta: Number(values.get('delta')),
                reason: values.get('reason'),
            });
            setStockBook(null);
            await invalidate();
        } catch (error) {
            setNotice({ error: true, text: error.response?.data?.error || 'Chưa điều chỉnh được tồn kho.' });
        } finally {
            setSaving(false);
        }
    };

    const data = options.data || emptyOptions;
    const filtered = (books.data || []).filter(book =>
        `${book.title} ${book.isbn}`.toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi'))
    );

    return (
        <>
            <div className="ss-admin-toolbar">
                <div><p className="ss-eyebrow">Store management</p><h1>Sách và danh mục</h1></div>
                <button
                    className="ss-button"
                    type="button"
                    onClick={() => { setNotice(null); setEditing(null); }}
                    disabled={!options.data}
                >
                    Thêm sách
                </button>
            </div>
            {notice && <p className="ss-form-feedback" role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
            {books.isPending ? <RequestState loading /> : books.isError ? (
                <RequestState error={books.error} retry={books.refetch} />
            ) : (
                <>
                    <label className="ss-field" style={{ maxWidth: 400, marginBlock: 20 }}>
                        Tìm trong danh mục
                        <input
                            type="search"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            placeholder="Tên sách hoặc ISBN"
                        />
                    </label>
                    <div className="ss-table-wrap">
                        <table className="ss-table">
                            <thead><tr>
                                <th scope="col">Sách</th><th scope="col">Giá</th><th scope="col">Kho</th>
                                <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
                            </tr></thead>
                            <tbody>
                                {filtered.map(book => (
                                    <tr key={book.id}>
                                        <td><strong>{book.title}</strong><br /><span className="ss-muted">{book.isbn}</span></td>
                                        <td><Price value={book.priceVnd} /></td>
                                        <td>{book.stock}</td>
                                        <td>{book.status === 'active' ? 'Đang bán' : 'Đã ẩn'}</td>
                                        <td><div className="ss-actions">
                                            <button
                                                className="ss-button ss-button-secondary"
                                                type="button"
                                                disabled={!options.data}
                                                onClick={() => { setNotice(null); setEditing(book); }}
                                            >
                                                Sửa
                                            </button>
                                            <button className="ss-button ss-button-secondary" type="button" onClick={() => changeVisibility(book)}>
                                                {book.status === 'active' ? 'Ẩn sách' : 'Hiện lại'}
                                            </button>
                                            <button
                                                className="ss-button ss-button-secondary"
                                                type="button"
                                                disabled={!capabilities.data?.stockAdjustment}
                                                title={!capabilities.data?.stockAdjustment ? 'Điều chỉnh tồn kho chưa sẵn sàng' : undefined}
                                                onClick={() => setStockBook(book)}
                                            >
                                                Điều chỉnh kho
                                            </button>
                                        </div></td>
                                    </tr>
                                ))}
                                {!filtered.length && <tr><td colSpan="5">Không tìm thấy sách.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {options.isError && <RequestState error={options.error} retry={options.refetch} />}
            <div className="ss-note">Thông tin trình độ, kỹ năng và lộ trình được cập nhật riêng ở mục Thông tin học tập.</div>
            <ReferenceManager />
            <Modal
                open={editing !== undefined}
                title={editing ? 'Sửa thông tin bán sách' : 'Thêm sách'}
                footer={null}
                onCancel={() => !saving && setEditing(undefined)}
                width={760}
                destroyOnHidden
            >
                <form key={editing?.id || 'new'} className="ss-modal-fields" onSubmit={save}>
                    <label className="ss-field">Tên sách<input name="title" required maxLength="255" defaultValue={editing?.title || ''} /></label>
                    <div className="ss-form-row">
                        <label className="ss-field">ISBN<input name="isbn" required maxLength="20" defaultValue={editing?.isbn || ''} /></label>
                        <label className="ss-field">Giá bán (đ)<input name="price" type="number" required min="0" step="1" max="99999999" defaultValue={editing?.priceVnd ?? ''} /></label>
                    </div>
                    <label className="ss-field">Mô tả<textarea name="description" maxLength="20000" defaultValue={editing?.description || ''} /></label>
                    <label className="ss-field">Ảnh bìa<input name="cover_url" maxLength="255" defaultValue={editing?.coverUrl || ''} placeholder="https://… hoặc /books/…" /></label>
                    <div className="ss-form-row">
                        <label className="ss-field">Nhà xuất bản
                            <select name="pid" defaultValue={editing?.raw.PID || ''}>
                                <option value="">Chưa chọn</option>
                                {data.publishers.map(item => <option value={item.Publisher_ID} key={item.Publisher_ID}>{item.Name}</option>)}
                            </select>
                        </label>
                        <label className="ss-field">Bộ sách
                            <select name="cid" defaultValue={editing?.raw.CID || ''}>
                                <option value="">Chưa chọn</option>
                                {data.collections.map(item => <option value={item.Collection_ID} key={item.Collection_ID}>{item.Name}</option>)}
                            </select>
                        </label>
                    </div>
                    <div className="ss-form-row">
                        <label className="ss-field">Tác giả (chọn ít nhất một)
                            <select name="authors" multiple required defaultValue={editing?.authorIds || []}>
                                {data.authors.map(item => <option value={item.Author_ID} key={item.Author_ID}>{item.First_name} {item.Last_name}</option>)}
                            </select>
                        </label>
                        <label className="ss-field">Danh mục
                            <select name="categories" multiple defaultValue={editing?.categoryIds || []}>
                                {data.categories.map(item => <option value={item.Category_ID} key={item.Category_ID}>{item.Name}</option>)}
                            </select>
                        </label>
                    </div>
                    <div className="ss-form-row">
                        <label className="ss-field">Ngày xuất bản<input name="publication_date" type="date" defaultValue={editing?.publicationDate || ''} /></label>
                        <label className="ss-field">Trạng thái
                            <select name="status" defaultValue={editing?.status || 'active'}>
                                <option value="active">Đang bán</option><option value="hidden">Ẩn khỏi cửa hàng</option>
                            </select>
                        </label>
                    </div>
                    {!editing && <label className="ss-field">Tồn kho ban đầu<input name="stock_quantity" type="number" required min="0" step="1" max="99999999" defaultValue="0" /></label>}
                    {notice?.error && <p className="ss-error-text" role="alert">{notice.text}</p>}
                    <div className="ss-actions">
                        <button className="ss-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu sách'}</button>
                        <button className="ss-button ss-button-secondary" type="button" disabled={saving} onClick={() => setEditing(undefined)}>Hủy</button>
                    </div>
                </form>
            </Modal>
            <Modal open={Boolean(stockBook)} title="Điều chỉnh tồn kho" footer={null} onCancel={() => !saving && setStockBook(null)} destroyOnHidden>
                <form className="ss-modal-fields" onSubmit={saveStock}>
                    <p>{stockBook?.title} · Hiện có {stockBook?.stock} cuốn</p>
                    <label className="ss-field">Số cuốn tăng / giảm<input name="delta" type="number" step="1" required placeholder="Ví dụ: 5 hoặc -2" /></label>
                    <label className="ss-field">Lý do<input name="reason" required maxLength="255" /></label>
                    {notice?.error && <p role="alert" className="ss-error-text">{notice.text}</p>}
                    <button className="ss-button" type="submit" disabled={saving}>Xác nhận điều chỉnh</button>
                </form>
            </Modal>
        </>
    );
}
