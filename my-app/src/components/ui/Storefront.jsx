import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightOutlined, BookOutlined, ReloadOutlined } from '@ant-design/icons';

export const GOALS = { GENERAL: 'Tiếng Anh nền tảng', IELTS: 'IELTS', TOEIC: 'TOEIC', COMMUNICATION: 'Giao tiếp', ACADEMIC: 'Học thuật' };
export const SKILLS = { GRAMMAR: 'Ngữ pháp', VOCABULARY: 'Từ vựng', READING: 'Đọc', LISTENING: 'Nghe', WRITING: 'Viết', SPEAKING: 'Nói', PRONUNCIATION: 'Phát âm' };

export function getBookStyling(title = '', authors = [], learning = null) {
    const t = (title || '').toUpperCase();
    const a = (Array.isArray(authors) ? authors.join(' ') : (authors || '')).toUpperCase();
    const goal = learning?.goals?.[0] || '';
    const levelMin = learning?.levelMin || '';
    const levelMax = learning?.levelMax || '';
    const cefr = levelMin ? `CEFR ${levelMin}${levelMax && levelMax !== levelMin ? ` - ${levelMax}` : ''}` : 'CEFR B1 - B2';

    if (t.includes('DESTINATION') || t.includes('MACMILLAN')) {
        return {
            publisher: 'MACMILLAN',
            displayTitle: 'DESTINATION B2 GRAMMAR',
            subtitle: 'Grammar & Vocabulary',
            cefr: 'CEFR B2',
            bg: 'linear-gradient(145deg, #7c3aed 0%, #6d28d9 100%)',
            accentColor: '#c4b5fd'
        };
    }
    if (t.includes('IELTS') || goal === 'IELTS') {
        const match = t.match(/IELTS\s*(\d+)/);
        const num = match ? match[1] : '18';
        return {
            publisher: 'CAMBRIDGE',
            displayTitle: `IELTS ${num} ACADEMIC`,
            subtitle: 'Authentic Practice Tests',
            cefr: cefr.includes('CEFR') ? cefr : 'CEFR B2 - C1',
            bg: 'linear-gradient(145deg, #1d4ed8 0%, #1e40af 100%)',
            accentColor: '#60a5fa'
        };
    }
    if (t.includes('GRAMMAR') || t.includes('MURPHY')) {
        let displayTitle = 'ENGLISH GRAMMAR IN USE';
        if (t.includes('ESSENTIAL')) displayTitle = 'ESSENTIAL GRAMMAR IN USE';
        else if (t.includes('BASIC')) displayTitle = 'BASIC GRAMMAR IN USE';
        return {
            publisher: 'RAYMOND MURPHY',
            displayTitle,
            subtitle: 'Self-study Reference',
            cefr: cefr.includes('CEFR') ? cefr : 'CEFR B1 - B2',
            bg: 'linear-gradient(145deg, #059669 0%, #047857 100%)',
            accentColor: '#6ee7b7'
        };
    }
    if (t.includes('WORD') || t.includes('VOCABULARY') || a.includes('GAIRNS')) {
        let displayTitle = 'WORD SKILLS INTERMEDIATE';
        if (t.includes('VOCABULARY')) displayTitle = 'VOCABULARY IN USE';
        return {
            publisher: 'OXFORD',
            displayTitle,
            subtitle: 'Vocabulary Mastery',
            cefr: cefr.includes('CEFR') ? cefr : 'CEFR B2',
            bg: 'linear-gradient(145deg, #ea580c 0%, #c2410c 100%)',
            accentColor: '#fdba74'
        };
    }
    if (t.includes('TOEIC') || goal === 'TOEIC') {
        return {
            publisher: 'ETS / PEARSON',
            displayTitle: 'TOEIC TEST PREPARATION',
            subtitle: 'Official Practice',
            cefr,
            bg: 'linear-gradient(145deg, #dc2626 0%, #991b1b 100%)',
            accentColor: '#fca5a5'
        };
    }
    if (t.includes('COLLINS') || t.includes('GET READY FOR IELTS') || a.includes('COLLINS')) {
        let displayTitle = 'COLLINS IELTS PRACTICE';
        if (t.includes('SPEAKING')) displayTitle = 'COLLINS IELTS SPEAKING';
        else if (t.includes('LISTENING')) displayTitle = 'COLLINS IELTS LISTENING';
        else if (t.includes('WRITING')) displayTitle = 'COLLINS IELTS WRITING';
        else if (t.includes('READING')) displayTitle = 'COLLINS IELTS READING';
        return {
            publisher: 'COLLINS',
            displayTitle,
            subtitle: 'English for Exams',
            cefr: cefr.includes('CEFR') ? cefr : 'CEFR B1 - B2',
            bg: 'linear-gradient(145deg, #b91c1c 0%, #991b1b 100%)',
            accentColor: '#fca5a5'
        };
    }
    if (t.includes('MOCKINGBIRD') || t.includes('GATSBY') || t.includes('1984') || t.includes('ANIMAL FARM') || t.includes('PREJUDICE')) {
        let displayTitle = 'CLASSIC LITERATURE';
        if (t.includes('MOCKINGBIRD')) displayTitle = 'TO KILL A MOCKINGBIRD';
        else if (t.includes('GATSBY')) displayTitle = 'THE GREAT GATSBY';
        else if (t.includes('1984')) displayTitle = 'GEORGE ORWELL 1984';
        else if (t.includes('ANIMAL FARM')) displayTitle = 'ANIMAL FARM';
        else if (t.includes('PREJUDICE')) displayTitle = 'PRIDE & PREJUDICE';
        return {
            publisher: 'PENGUIN CLASSICS',
            displayTitle,
            subtitle: 'Original English Prose',
            cefr: 'CEFR B2 - C1',
            bg: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
            accentColor: '#94a3b8'
        };
    }
    if (t.includes('HABITS') || t.includes('SAPIENS')) {
        const displayTitle = t.includes('HABITS') ? 'ATOMIC HABITS' : 'SAPIENS: BRIEF HISTORY';
        return {
            publisher: 'GLOBAL BESTSELLER',
            displayTitle,
            subtitle: 'Personal Growth & Insight',
            cefr: 'CEFR B2',
            bg: 'linear-gradient(145deg, #d97706 0%, #b45309 100%)',
            accentColor: '#fde68a'
        };
    }
    return {
        publisher: 'STUDYSHELF ENGLISH',
        displayTitle: title.replace(/,\s*(Fifth|Fourth|Third|Second|First)\s*Edition.*/i, '').slice(0, 32).toUpperCase(),
        subtitle: 'Academic English Core',
        cefr,
        bg: 'linear-gradient(145deg, #0f766e 0%, #115e59 100%)',
        accentColor: '#5eead4'
    };
}

export function Price({ value }) {
    return <span className="ss-price">{Number.isSafeInteger(value) && value >= 0 ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value) : 'Đang cập nhật giá'}</span>;
}

export function resolveBookCoverUrl(src, title = '') {
    if (src && !src.includes('unsplash.com') && !src.includes('placeholder') && !src.includes('susercontent.com') && !src.includes('tikicdn.com')) {
        return src;
    }
    const t = (title || '').toUpperCase();
    if (t.includes('IELTS 18')) return 'https://cdn1.fahasa.com/media/catalog/product/b/_/b_a-18aca-1_1.jpg';
    if (t.includes('IELTS 19')) return 'https://cdn1.fahasa.com/media/catalog/product/b/i/bia1-ielts-19aca.jpg';
    if (t.includes('IELTS 20')) return 'https://cdn1.fahasa.com/media/catalog/product/b/i/bia-1-ielts-20-aca.jpg';
    if (t.includes('IELTS 17')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781108933810.jpg';
    if (t.includes('IELTS 16')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781108933858.jpg';
    if (t.includes('IELTS 15')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781108781619.jpg';
    if (t.includes('GRAMMAR IN USE')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781108457651.jpg';
    if (t.includes('ESSENTIAL GRAMMAR')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781107480551.jpg';
    if (t.includes('WORD SKILLS') && t.includes('INTERMEDIATE')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9780194605700.jpg';
    if (t.includes('WORD SKILLS') && t.includes('BASIC')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9780194605663.jpg';
    if (t.includes('WORD SKILLS') && t.includes('ADVANCED')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9780194605748.jpg';
    if (t.includes('DESTINATION')) return 'https://cdn1.fahasa.com/media/catalog/product/8/9/8935246937136.jpg';
    if (t.includes('OFFICIAL CAMBRIDGE GUIDE')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9781107620698.jpg';
    if (t.includes('MARKETING')) return 'https://cdn1.fahasa.com/media/catalog/product/9/7/9780521124607.jpg';
    if (t.includes('TO KILL A MOCKINGBIRD')) return 'https://covers.openlibrary.org/b/isbn/9780060935467-L.jpg';
    if (t.includes('PRIDE AND PREJUDICE')) return 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg';
    if (t.includes('GREAT GATSBY')) return 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg';
    if (t.includes('ANIMAL FARM')) return 'https://covers.openlibrary.org/b/isbn/9780451526342-L.jpg';
    if (t.includes('1984')) return 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg';
    if (t.includes('SAPIENS')) return 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg';
    if (t.includes('ATOMIC HABITS')) return 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg';
    return null;
}

export function BookCover({ src, title, authors = [], learning = null, eager = false, preferMockup = false }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    const styleInfo = getBookStyling(title, authors, learning);
    const resolvedSrc = resolveBookCoverUrl(src, title);
    const showMockup = preferMockup || !resolvedSrc || failed;

    return (
        <div className="ss-cover-wrap">
            <span className="ss-cefr-badge">{styleInfo.cefr}</span>
            {showMockup ? (
                <div
                    className="ss-fake-cover"
                    style={{ background: styleInfo.bg }}
                    role="img"
                    aria-label={`Bìa sách ${title}`}
                >
                    <small className="ss-cover-pub">{styleInfo.publisher}</small>
                    <div className="ss-cover-title">{styleInfo.displayTitle || title}</div>
                    <small className="ss-cover-sub">{styleInfo.subtitle}</small>
                </div>
            ) : (
                <img
                    src={resolvedSrc}
                    alt={`Bìa sách ${title}`}
                    className="ss-cover-img"
                    width="240"
                    height="320"
                    loading={eager ? 'eager' : 'lazy'}
                    onError={() => setFailed(true)}
                />
            )}
        </div>
    );
}

export function LearningTags({ learning }) {
    if (!learning) return <span className="ss-muted ss-small">Thông tin học tập đang cập nhật</span>;
    return <div className="ss-tags">{learning.levelMin && <span>{learning.levelMin}{learning.levelMax && learning.levelMax !== learning.levelMin ? `–${learning.levelMax}` : ''}</span>}{learning.skills?.slice(0, 3).map(skill => <span key={skill}>{SKILLS[skill] || skill}</span>)}</div>;
}

export function BookCard({ book, preferMockup = false }) {
    const authorText = (Array.isArray(book.authors) ? book.authors.join(', ') : book.authors) || 'Cambridge University Press';

    return (
        <article className="ss-book-card">
            <Link to={`/product-details/${encodeURIComponent(book.id)}`} className="ss-book-link" aria-label={`Xem sách ${book.title}`}>
                <BookCover src={book.coverUrl} title={book.title} authors={book.authors} learning={book.learning} preferMockup={preferMockup} />
                <div className="ss-book-copy">
                    <h3 title={book.title}>{book.title}</h3>
                    <p className="ss-book-author">{authorText}</p>
                    <div className="ss-book-bottom">
                        <Price value={book.priceVnd} />
                        <span className="ss-buy-btn">+ Thêm giỏ</span>
                    </div>
                </div>
            </Link>
        </article>
    );
}
export function BookGrid({ books, preferMockup = false }) { return <div className="ss-book-grid">{books.map(book => <BookCard key={book.id} book={book} preferMockup={preferMockup} />)}</div>; }
export function RequestState({ loading, error, title = 'Chưa tìm thấy sách phù hợp', children, retry }) {
    if (loading) return <div role="status" aria-live="polite" className="ss-state"><div className="ss-skeleton" /><p>Đang tải tủ sách…</p></div>;
    return <div className="ss-state" role={error ? 'alert' : 'status'}><BookOutlined aria-hidden="true" /><h2>{error ? 'Chưa thể tải nội dung' : title}</h2><p>{error ? (error.response?.data?.error || 'Kết nối hiện chưa sẵn sàng. Bạn vui lòng thử lại.') : children}</p>{error && retry ? <button className="ss-button ss-button-secondary" type="button" onClick={retry}><ReloadOutlined aria-hidden="true" /> Thử lại</button> : <Link className="ss-button ss-button-secondary" to="/products">Khám phá tủ sách <ArrowRightOutlined aria-hidden="true" /></Link>}</div>;
}
export function Breadcrumbs({ current }) { return <nav className="ss-breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><Link to="/products">Tủ sách</Link><span aria-hidden="true">/</span><span aria-current="page">{current}</span></nav>; }
export function PageHeading({ eyebrow, title, children }) { return <header className="ss-page-heading">{eyebrow && <p className="ss-eyebrow">{eyebrow}</p>}<h1>{title}</h1>{children && <p>{children}</p>}</header>; }
