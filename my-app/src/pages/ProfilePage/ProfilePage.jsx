import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '../../Services/httpClient';
import { updateUser } from '../../redux/slide/userSlide';
import { PageHeading, RequestState } from '../../components/ui/Storefront';

const sessionIdentity = user => JSON.stringify([user?.id || user?.name || '', user?.access_token || '']);

export default function ProfilePage() {
    const user = useSelector(state => state.user);
    const dispatch = useDispatch();
    const store = useStore();
    const cache = useQueryClient();
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);
    const sessionKey = sessionIdentity(user);
    const currentSession = useRef(sessionKey);
    currentSession.current = sessionKey;
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);
    useEffect(() => { setSaving(false); setNotice(null); }, [sessionKey]);
    const key = ['personal-profile', user?.id || user?.name];
    const profile = useQuery({ queryKey: key, queryFn: async () => (await httpClient.get('/profile')).data, enabled: Boolean(user?.access_token), retry: false });
    if (!user?.access_token) return <div className="ss-container ss-section"><RequestState title="Đăng nhập để xem hồ sơ">Thông tin cá nhân của bạn được lưu trong tài khoản. <Link to="/sign-in">Đăng nhập</Link>.</RequestState></div>;
    if (profile.isPending) return <div className="ss-container ss-section"><RequestState loading /></div>;
    if (profile.isError) return <div className="ss-container ss-section"><RequestState error={profile.error} retry={profile.refetch} /></div>;
    const data = profile.data;
    const save = async event => {
        event.preventDefault(); setSaving(true); setNotice(null);
        const fields = new FormData(event.currentTarget);
        const requestedSession = sessionKey;
        const isCurrent = () => {
            // Redux changes synchronously; the next React render may still be pending.
            const active = store.getState().user;
            return mounted.current && currentSession.current === requestedSession
                && sessionIdentity(active) === requestedSession
                && (!active.sessionStatus || active.sessionStatus === 'authenticated');
        };
        const payload = Object.fromEntries(['firstName','lastName','email','street','city','country'].map(name => [name, String(fields.get(name) || '').trim()]));
        try {
            await httpClient.put('/profile', payload);
            if (!isCurrent()) return;
            const updated = (await httpClient.get('/profile')).data;
            if (!isCurrent()) return;
            cache.setQueryData(key, updated);
            dispatch(updateUser({ ...updated, id: updated.id || updated.User_ID, access_token: user.access_token }));
            setNotice({ text: 'Đã lưu thông tin cá nhân.' });
        } catch (error) { if (isCurrent()) setNotice({ error: true, text: error.response?.data?.error || 'Chưa lưu được hồ sơ. Bạn vui lòng thử lại.' }); }
        finally { if (isCurrent()) setSaving(false); }
    };
    return <div className="ss-container"><PageHeading eyebrow="Your account" title="Thông tin cá nhân">Quản lý thông tin liên hệ và địa chỉ của bạn.</PageHeading><form key={JSON.stringify(data)} className="ss-profile-form" onSubmit={save}><div className="ss-form-row"><label className="ss-field">Họ<input name="lastName" defaultValue={data.Last_name || ''} required maxLength="50" autoComplete="family-name" /></label><label className="ss-field">Tên<input name="firstName" defaultValue={data.First_name || ''} required maxLength="50" autoComplete="given-name" /></label></div><label className="ss-field">Email<input name="email" type="email" required defaultValue={data.Email || ''} maxLength="100" autoComplete="email" /></label><label className="ss-field">Địa chỉ<input name="street" defaultValue={data.Street || ''} maxLength="100" autoComplete="street-address" /></label><div className="ss-form-row"><label className="ss-field">Tỉnh / thành phố<input name="city" defaultValue={data.City || ''} maxLength="50" autoComplete="address-level1" /></label><label className="ss-field">Quốc gia<input name="country" defaultValue={data.Country || ''} maxLength="50" autoComplete="country-name" /></label></div>{notice && <p className="ss-form-feedback" role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}<div className="ss-actions"><button className="ss-button" disabled={saving} type="submit">{saving ? 'Đang lưu…' : 'Lưu thay đổi'}</button><Link className="ss-text-link" to="/phones">Quản lý số điện thoại</Link></div><div className="ss-note">Mục tiêu và ngân sách học tập được quản lý riêng trong <Link to="/learning-profile">hồ sơ học tập</Link>.</div></form></div>;
}
