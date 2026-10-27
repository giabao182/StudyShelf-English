import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import httpClient from '../../../Services/httpClient';
import { RequestState } from '../../../components/ui/Storefront';

export default function ReviewSection({ bookId }) {
    const user = useSelector(state => state.user);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState(null);
    const reviews = useQuery({ queryKey: ['book-reviews', bookId], queryFn: async () => (await httpClient.get(`/reviews/${encodeURIComponent(bookId)}`)).data, enabled: Boolean(bookId), retry: false });
    const submit = async event => {
        event.preventDefault(); const form = event.currentTarget; setBusy(true); setNotice(null);
        const fields = new FormData(form);
        try { await httpClient.post('/reviews', { bookId, rating: Number(fields.get('rating')), content: String(fields.get('content')).trim() }); form.reset(); await reviews.refetch(); setNotice({ text: 'Đã gửi đánh giá.' }); }
        catch (error) { setNotice({ error: true, text: error.response?.data?.error || 'Chưa gửi được đánh giá.' }); }
        finally { setBusy(false); }
    };
    const remove = async id => {
        setNotice(null);
        try { await httpClient.delete(`/reviews/${encodeURIComponent(id)}`); await reviews.refetch(); }
        catch (error) { setNotice({ error: true, text: error.response?.data?.error || 'Chưa xóa được đánh giá.' }); }
    };
    const values = Array.isArray(reviews.data) ? reviews.data : [];
    const average = values.length ? (values.reduce((sum, row) => sum + Number(row.Rating), 0) / values.length).toFixed(1) : null;
    return <><div className="ss-section-title"><h2>Đánh giá từ người đọc</h2>{average && <span>{average} / 5 · {values.length} đánh giá</span>}</div>{reviews.isPending ? <RequestState loading /> : reviews.isError ? <RequestState error={reviews.error} retry={reviews.refetch} /> : <ul style={{ listStyle: 'none', padding: 0 }}>{values.map(row => <li key={row.Review_ID} style={{ paddingBlock: 20, borderBottom: '1px solid var(--ss-line)' }}><div className="ss-actions" style={{ justifyContent: 'space-between' }}><strong>{row.First_name} {row.Last_name}</strong><span aria-label={`${row.Rating} trên 5 điểm`}>{row.Rating} / 5</span></div><p style={{ whiteSpace: 'pre-wrap', marginBlock: 10 }}>{row.Review_content || 'Người đọc chưa để lại nhận xét.'}</p>{user?.id && String(row.Buyer_ID) === String(user.id) && <button type="button" className="ss-button ss-button-secondary" onClick={() => remove(row.Review_ID)}>Xóa đánh giá của tôi</button>}</li>)}{!values.length && <li className="ss-muted">Chưa có đánh giá cho cuốn sách này.</li>}</ul>}{notice && <p className="ss-form-feedback" role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}{user?.access_token ? <form className="ss-profile-form" onSubmit={submit}><label className="ss-field">Mức đánh giá<select name="rating" required defaultValue=""><option value="" disabled>Chọn điểm từ 1 đến 5</option>{[5,4,3,2,1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></label><label className="ss-field">Nhận xét<textarea name="content" required minLength="3" maxLength="2000" placeholder="Chia sẻ trải nghiệm đọc và sử dụng tài liệu của bạn" /></label><button className="ss-button" type="submit" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi đánh giá'}</button></form> : <p className="ss-note"><Link to="/sign-in">Đăng nhập</Link> để chia sẻ đánh giá của bạn.</p>}</>;
}
