import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightOutlined, BookOutlined, ReloadOutlined } from '@ant-design/icons';

export const GOALS = { GENERAL: 'Tiếng Anh nền tảng', IELTS: 'IELTS', TOEIC: 'TOEIC', COMMUNICATION: 'Giao tiếp', ACADEMIC: 'Học thuật' };
export const SKILLS = { GRAMMAR: 'Ngữ pháp', VOCABULARY: 'Từ vựng', READING: 'Đọc', LISTENING: 'Nghe', WRITING: 'Viết', SPEAKING: 'Nói', PRONUNCIATION: 'Phát âm' };
export function Price({ value }) {
    return <span className="ss-price">{Number.isSafeInteger(value) && value >= 0 ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value) : 'Đang cập nhật giá'}</span>;
}
export function BookCover({ src, title, eager = false }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    return <div className="ss-cover">{src && !failed ? <img src={src} alt={`Bìa sách ${title}`} width="240" height="320" loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} /> : <div className="ss-cover-placeholder" role="img" aria-label={`Chưa có ảnh bìa: ${title}`}><BookOutlined aria-hidden="true" /><span>{title}</span><small>STUDYSHELF ENGLISH</small></div>}</div>;
}
export function LearningTags({ learning }) {
    if (!learning) return <span className="ss-muted ss-small">Thông tin học tập đang cập nhật</span>;
    return <div className="ss-tags">{learning.levelMin && <span>{learning.levelMin}{learning.levelMax && learning.levelMax !== learning.levelMin ? `–${learning.levelMax}` : ''}</span>}{learning.skills?.slice(0, 3).map(skill => <span key={skill}>{SKILLS[skill] || skill}</span>)}</div>;
}
export function BookCard({ book }) {
    return <article className="ss-book-card"><Link to={`/product-details/${encodeURIComponent(book.id)}`} className="ss-book-link" aria-label={`Xem sách ${book.title}`}><BookCover src={book.coverUrl} title={book.title} /><div className="ss-book-copy"><p className="ss-eyebrow">{book.learning?.goals?.map(goal => GOALS[goal] || goal).join(' · ') || book.categories[0] || 'Tủ sách'}</p><h3>{book.title}</h3><p className="ss-book-author">{book.authors.join(', ') || 'Tác giả đang cập nhật'}</p><LearningTags learning={book.learning} /><div className="ss-book-bottom"><Price value={book.priceVnd} /><span className={book.stock > 0 ? 'ss-stock' : 'ss-muted'}>{book.stock > 0 ? 'Còn hàng' : 'Hết hàng'}</span></div></div></Link></article>;
}
export function BookGrid({ books }) { return <div className="ss-book-grid">{books.map(book => <BookCard key={book.id} book={book} />)}</div>; }
export function RequestState({ loading, error, title = 'Chưa tìm thấy sách phù hợp', children, retry }) {
    if (loading) return <div role="status" aria-live="polite" className="ss-state"><div className="ss-skeleton" /><p>Đang tải tủ sách…</p></div>;
    return <div className="ss-state" role={error ? 'alert' : 'status'}><BookOutlined aria-hidden="true" /><h2>{error ? 'Chưa thể tải nội dung' : title}</h2><p>{error ? (error.response?.data?.error || 'Kết nối hiện chưa sẵn sàng. Bạn vui lòng thử lại.') : children}</p>{error && retry ? <button className="ss-button ss-button-secondary" type="button" onClick={retry}><ReloadOutlined aria-hidden="true" /> Thử lại</button> : <Link className="ss-button ss-button-secondary" to="/products">Khám phá tủ sách <ArrowRightOutlined aria-hidden="true" /></Link>}</div>;
}
export function Breadcrumbs({ current }) { return <nav className="ss-breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><Link to="/products">Tủ sách</Link><span aria-hidden="true">/</span><span aria-current="page">{current}</span></nav>; }
export function PageHeading({ eyebrow, title, children }) { return <header className="ss-page-heading">{eyebrow && <p className="ss-eyebrow">{eyebrow}</p>}<h1>{title}</h1>{children && <p>{children}</p>}</header>; }
