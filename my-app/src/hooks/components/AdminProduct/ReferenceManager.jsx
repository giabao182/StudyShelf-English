import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from 'antd';
import httpClient from '../../../Services/httpClient';
import { getAdminOptions } from '../../../Services/ProductService';
export default function ReferenceManager() {
    const cache = useQueryClient();
    const options = useQuery({ queryKey: ['admin-catalog-options'], queryFn: getAdminOptions, retry: false });
    const [edit, setEdit] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const reload = () => Promise.all([cache.invalidateQueries({ queryKey: ['admin-catalog-options'] }), cache.invalidateQueries({ queryKey: ['admin-catalog'] }), cache.invalidateQueries({ queryKey: ['catalog'] }), cache.invalidateQueries({ queryKey: ['catalog-book'] })]);
    const save = async event => {
        event.preventDefault(); setBusy(true); setError('');
        const values = Object.fromEntries(new FormData(event.currentTarget));
        if (edit.kind === 'categories') values.level = Number(values.level);
        const path = edit.kind === 'authors' ? '/authors' : '/category';
        try { if (edit.id) await httpClient.put(`${path}/${encodeURIComponent(edit.id)}`, values); else await httpClient.post(path, values); setEdit(null); await reload(); }
        catch (failure) { setError(failure.response?.data?.error || 'Chưa lưu được thông tin.'); }
        finally { setBusy(false); }
    };
    const remove = (kind, id) => Modal.confirm({ title: 'Xóa mục chưa được sử dụng?', content: 'Mục đang được sách hoặc danh mục khác tham chiếu sẽ được giữ lại.', okText: 'Xóa', cancelText: 'Giữ lại', okButtonProps: { danger: true }, onOk: async () => {
        try { await httpClient.delete(`${kind === 'authors' ? '/authors' : '/category'}/${encodeURIComponent(id)}`); await reload(); }
        catch (failure) { setError(failure.response?.data?.error || 'Chưa xóa được thông tin.'); }
    } });
    if (!options.data) return null;
    return <>{error && !edit && <p role="alert" className="ss-error-text">{error}</p>}{['authors','categories'].map(kind => <details className="ss-filters" style={{ marginTop: 20 }} key={kind}><summary>{kind === 'authors' ? 'Quản lý tác giả' : 'Quản lý danh mục'}</summary><div style={{ padding: '0 18px 18px' }}><button type="button" className="ss-button ss-button-secondary" onClick={() => { setError(''); setEdit({ kind }); }}>Thêm {kind === 'authors' ? 'tác giả' : 'danh mục'}</button><ul style={{ listStyle: 'none', padding: 0 }}>{options.data[kind].map(item => { const id = item.Author_ID || item.Category_ID; return <li key={id} className="ss-actions" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--ss-line)', paddingBlock: 12 }}><span>{item.Name || `${item.First_name} ${item.Last_name}`}</span><div className="ss-actions"><button className="ss-button ss-button-secondary" type="button" onClick={async () => { setError(''); try { const full = kind === 'categories' ? (await httpClient.get(`/category/${id}`)).data : (await httpClient.get('/authors')).data.find(author => author.Author_ID === id); setEdit({ kind, id, item: full }); } catch { setError('Chưa tải được thông tin.'); } }}>Sửa</button><button className="ss-button ss-button-danger" type="button" onClick={() => remove(kind, id)}>Xóa</button></div></li>; })}</ul></div></details>)}<Modal open={Boolean(edit)} title={edit?.kind === 'authors' ? 'Thông tin tác giả' : 'Thông tin danh mục'} footer={null} onCancel={() => !busy && setEdit(null)} destroyOnHidden><form key={`${edit?.kind}-${edit?.id || 'new'}`} className="ss-modal-fields" onSubmit={save}>{edit?.kind === 'authors' ? <><label className="ss-field">Tên<input name="first_name" required maxLength="50" defaultValue={edit?.item?.First_name || ''} /></label><label className="ss-field">Họ<input name="last_name" required maxLength="50" defaultValue={edit?.item?.Last_name || ''} /></label><label className="ss-field">Bút danh<input name="pen_name" maxLength="50" defaultValue={edit?.item?.Pen_name || ''} /></label><label className="ss-field">Năm sinh<input name="yob" type="number" min="1000" max={new Date().getFullYear()} defaultValue={edit?.item?.YOB || ''} /></label></> : <><label className="ss-field">Tên danh mục<input name="name" required maxLength="50" defaultValue={edit?.item?.Name || ''} /></label><label className="ss-field">Cấp danh mục<input name="level" required type="number" min="1" max="4" step="1" defaultValue={edit?.item?.Level || 1} /></label><label className="ss-field">Mô tả<textarea name="description" maxLength="2000" defaultValue={edit?.item?.Description || ''} /></label></>}{error && <p className="ss-error-text" role="alert">{error}</p>}<button className="ss-button" type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thông tin'}</button></form></Modal></>;
}
