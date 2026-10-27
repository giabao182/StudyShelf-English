import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { ShoppingOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { getBook, listBooks } from '../../../Services/ProductService';
import { addStorefrontBook } from '../../../Services/storefrontBridge';
import { BookCover, BookGrid, Breadcrumbs, LearningTags, Price, RequestState, GOALS } from '../../../components/ui/Storefront';
import ReviewSection from '../ReviewSection/ReviewSection';
import httpClient from '../../../Services/httpClient';

export default function ProductDetailComponent({ idProduct }) {
    const user = useSelector(state => state.user);
    const navigate = useNavigate();
    const location = useLocation();
    const [quantity, setQuantity] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [savingFavorite, setSavingFavorite] = useState(false);
    const loggedView = useRef('');
    const [notice, setNotice] = useState(null);
    const detail = useQuery({ queryKey: ['catalog-book', idProduct], queryFn: ({ signal }) => getBook(idProduct, { signal }), enabled: Boolean(idProduct), retry: false });
    const related = useQuery({ queryKey: ['catalog', { sort: 'newest' }], queryFn: ({ signal }) => listBooks({ sort: 'newest' }, { signal }), retry: false });
    useEffect(() => {
        if (!detail.data?.id || !user?.access_token) return;
        const key = `${detail.data.id}:${user.id || user.name}`;
        if (loggedView.current === key) return;
        loggedView.current = key;
        httpClient.post('/history/browsing', { bookId: detail.data.id }).catch(() => {});
    }, [detail.data?.id, user?.access_token, user?.id, user?.name]);
    if (detail.isPending) return <div className="ss-container ss-section"><RequestState loading /></div>;
    if (detail.isError) return <div className="ss-container ss-section"><RequestState error={detail.error} retry={detail.refetch} /></div>;
    const book = detail.data;
    const saveFavorite = async () => {
        if (!user?.access_token) { navigate('/sign-in', { state: { from: location.pathname } }); return; }
        setSavingFavorite(true); setNotice(null);
        try { const { data } = await httpClient.post('/wishlist', { bookId: book.id, wishlistId: null }); setNotice({ text: data.message || 'Đã lưu sách yêu thích.', to: '/wishlist' }); }
        catch (error) { setNotice({ error: true, text: error.response?.data?.error || 'Chưa lưu được sách yêu thích.' }); }
        finally { setSavingFavorite(false); }
    };
    const add = async event => {
        event.preventDefault();
        if (!user?.access_token) { navigate('/sign-in', { state: { from: location.pathname } }); return; }
        if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > book.stock) { setNotice({ error: true, text: 'Chọn số lượng hợp lệ trong tồn kho hiện tại.' }); return; }
        setSubmitting(true); setNotice(null);
        try { await addStorefrontBook({ bookId: book.id, quantity }); setNotice({ text: 'Đã thêm sách vào giỏ hàng.' }); }
        catch (error) {
            if (error.response?.status === 401) navigate('/sign-in', { state: { from: location.pathname } });
            else setNotice({ error: true, text: error.response?.data?.error || 'Chưa thể thêm sách. Bạn vui lòng thử lại.' });
        } finally { setSubmitting(false); }
    };
    return <div className="ss-container"><Breadcrumbs current={book.title} /><section className="ss-detail"><BookCover src={book.coverUrl} title={book.title} eager /><div><p className="ss-eyebrow">{book.learning?.goals?.map(goal => GOALS[goal] || goal).join(' · ') || 'Your next chapter'}</p><h1>{book.title}</h1><p className="ss-muted">{book.authors.join(', ') || 'Tác giả đang cập nhật'}</p><LearningTags learning={book.learning} /><dl className="ss-detail-meta"><dt>ISBN</dt><dd>{book.isbn || 'Đang cập nhật'}</dd><dt>Nhà xuất bản</dt><dd>{book.publisher || 'Đang cập nhật'}</dd><dt>Tồn kho</dt><dd>{book.stock > 0 ? `${book.stock} cuốn` : 'Tạm hết hàng'}</dd>{book.learning?.language && <><dt>Ngôn ngữ</dt><dd>{book.learning.language}</dd></>}{book.learning?.role && <><dt>Vai trò tài liệu</dt><dd>{book.learning.role}</dd></>}{book.learning?.estimatedMinutes > 0 && <><dt>Thời lượng ước tính</dt><dd>{Math.round(book.learning.estimatedMinutes / 60 * 10) / 10} giờ</dd></>}</dl><Price value={book.priceVnd} /><form className="ss-purchase" onSubmit={add}><div className="ss-actions"><label className="ss-field">Số lượng<input aria-label="Số lượng sách" type="number" min="1" step="1" max={book.stock || 1} value={quantity} onChange={event => setQuantity(event.target.value === '' ? '' : Number(event.target.value))} disabled={!book.stock || submitting} /></label><button className="ss-button" type="submit" disabled={!book.stock || book.priceVnd === null || submitting}><ShoppingOutlined aria-hidden="true" />{submitting ? 'Đang thêm…' : book.stock ? 'Thêm vào giỏ hàng' : 'Tạm hết hàng'}</button></div>{notice && <p className="ss-form-feedback" role={notice.error ? 'alert' : 'status'} style={{ marginTop: 16 }}>{notice.text} {!notice.error && <Link to={notice.to || "/cart"}>{notice.to ? "Xem sách đã lưu" : "Xem giỏ hàng"}</Link>}</p>}<button className="ss-text-link" style={{ border: 0, background: "none", padding: 0, marginTop: 14 }} type="button" disabled={savingFavorite} onClick={saveFavorite}>{savingFavorite ? "Đang lưu…" : "Lưu vào yêu thích"}</button></form><p className="ss-small ss-muted" style={{ marginTop: 14 }}>Phí giao hàng được tính tại bước thanh toán.</p><Link className="ss-text-link" to="/recommendations">Tìm sách bổ trợ theo mục tiêu <ArrowRightOutlined /></Link></div></section><section className="ss-section"><h2>Về cuốn sách này</h2><p className="ss-description">{book.description || 'Nội dung chi tiết đang được cập nhật. Bạn có thể tham khảo tác giả, nhà xuất bản và thông tin học tập ở trên trước khi lựa chọn.'}</p></section><section className="ss-section" aria-label="Đánh giá sách"><ReviewSection bookId={book.id} /></section>{related.data?.some(item => item.id !== book.id) && <section className="ss-section"><div className="ss-section-title"><h2>Khám phá thêm</h2><Link className="ss-text-link" to="/products">Xem tủ sách <ArrowRightOutlined /></Link></div><BookGrid books={related.data.filter(item => item.id !== book.id).slice(0, 4)} /></section>}</div>;
}
