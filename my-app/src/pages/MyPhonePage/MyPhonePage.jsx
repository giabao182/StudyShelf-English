import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { Modal } from 'antd';
import httpClient from '../../Services/httpClient';
import { PageHeading, RequestState } from '../../components/ui/Storefront';

export default function MyPhonePage() {
    const user = useSelector(state => state.user);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);
    const phones = useQuery({ queryKey: ['personal-phones', user?.id || user?.name], queryFn: async () => (await httpClient.get('/profile/phones')).data, enabled: Boolean(user?.access_token), retry: false });
    const add = async event => {
        event.preventDefault(); const form = event.currentTarget; setBusy(true); setNotice(null);
        try { await httpClient.post('/profile/phones', { phoneNumber: String(new FormData(form).get('phone')).trim() }); form.reset(); await phones.refetch(); setNotice({ text: 'Đã thêm số điện thoại.' }); }
        catch (error) { setNotice({ error: true, text: error.response?.data?.error || 'Chưa thêm được số điện thoại.' }); }
        finally { setBusy(false); }
    };
    const remove = phone => Modal.confirm({ title: 'Xóa số điện thoại?', content: phone, okText: 'Xóa', cancelText: 'Giữ lại', okButtonProps: { danger: true }, onOk: async () => {
        try { await httpClient.delete(`/profile/phones/${encodeURIComponent(phone)}`); await phones.refetch(); }
        catch (error) { setNotice({ error: true, text: error.response?.data?.error || 'Chưa xóa được số điện thoại.' }); }
    } });
    return <div className="ss-container"><PageHeading eyebrow="Your account" title="Số điện thoại liên hệ"><Link to="/profile">Quay lại hồ sơ cá nhân</Link></PageHeading>{!user?.access_token ? <RequestState title="Bạn cần đăng nhập"><Link to="/sign-in">Đăng nhập để quản lý số điện thoại.</Link></RequestState> : phones.isPending ? <RequestState loading /> : phones.isError ? <RequestState error={phones.error} retry={phones.refetch} /> : <div className="ss-profile-form"><form onSubmit={add}><label className="ss-field">Thêm số điện thoại<input name="phone" type="tel" autoComplete="tel" required maxLength="20" pattern="[+0-9][0-9 ()-]{7,19}" placeholder="Số dùng để liên hệ khi giao hàng" /></label><button className="ss-button" type="submit" disabled={busy} style={{ marginTop: 16 }}>{busy ? 'Đang thêm…' : 'Thêm số điện thoại'}</button></form>{notice && <p className="ss-form-feedback" role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}<ul style={{ padding: 0, listStyle: 'none' }}>{(phones.data || []).map(phone => <li key={phone} className="ss-actions" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--ss-line)', paddingBlock: 12 }}><span>{phone}</span><button className="ss-button ss-button-danger" onClick={() => remove(phone)} type="button" aria-label={`Xóa số ${phone}`}>Xóa</button></li>)}{!phones.data?.length && <li className="ss-muted">Bạn chưa thêm số điện thoại.</li>}</ul></div>}</div>;
}
