import React, { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import httpClient from '../../Services/httpClient';
import { FilterOutlined } from '@ant-design/icons';
import { listBooks, getCapabilities } from '../../Services/ProductService';
import { BookGrid, GOALS, SKILLS, PageHeading, RequestState } from '../../components/ui/Storefront';

const FILTERS = ['search', 'goal', 'skill', 'level', 'language', 'minPrice', 'maxPrice', 'inStock', 'sort'];
const PAGE_SIZE = 12;
export default function ProductsPage() {
    const user = useSelector(state => state.user);
    const loggedSearch = useRef('');
    const [params, setParams] = useSearchParams();
    const query = params.toString();
    const filters = useMemo(() => {
        const values = new URLSearchParams(query);
        return Object.fromEntries(FILTERS.filter(key => values.get(key)).map(key => [key, values.get(key)]));
    }, [query]);
    const catalog = useQuery({ queryKey: ['catalog', filters], queryFn: ({ signal }) => listBooks(filters, { signal }), retry: false });
    const capabilities = useQuery({ queryKey: ['catalog-capabilities'], queryFn: getCapabilities, retry: false, staleTime: 60000 });
    const metadataReady = capabilities.data?.learningMetadata === true;
    const books = catalog.data || [];
    useEffect(() => {
        if (!user?.access_token || !filters.search || !catalog.isSuccess) return;
        const key = `${user.id || user.name}:${filters.search}`;
        if (loggedSearch.current === key) return;
        loggedSearch.current = key;
        httpClient.post('/history/search', { searchQuery: filters.search, resultCount: catalog.data.length }).catch(() => {});
    }, [user?.access_token, user?.id, user?.name, filters.search, catalog.isSuccess, catalog.data]);
    const pages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
    const requestedPage = Number(params.get('page'));
    const page = Math.min(pages, Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);
    const movePage = value => { const next = new URLSearchParams(params); next.set('page', String(value)); setParams(next); };
    const submit = event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const next = new URLSearchParams();
        FILTERS.filter(key => key !== 'sort').forEach(key => { const value = values.get(key); if (value) next.set(key, key === 'inStock' ? 'true' : String(value).trim()); });
        if (filters.sort) next.set('sort', filters.sort);
        setParams(next);
    };
    return <div className="ss-container"><PageHeading eyebrow="Find your next chapter" title="Tủ sách cho hành trình của bạn">Tìm theo tên, tác giả hoặc ISBN. Kết hợp bộ lọc để chọn tài liệu trong ngân sách của bạn.</PageHeading><div className="ss-catalog"><details className="ss-filters" open><summary><FilterOutlined /> Bộ lọc sách</summary><form key={query} className="ss-filter-form" onSubmit={submit}><label className="ss-field">Từ khóa<input name="search" type="search" maxLength="200" defaultValue={filters.search || ''} placeholder="Tên sách, tác giả, ISBN" /></label><label className="ss-field">Mục tiêu<select name="goal" defaultValue={filters.goal || ''} disabled={!metadataReady}><option value="">Tất cả mục tiêu</option>{Object.entries(GOALS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="ss-field">Kỹ năng<select name="skill" defaultValue={filters.skill || ''} disabled={!metadataReady}><option value="">Tất cả kỹ năng</option>{Object.entries(SKILLS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="ss-field">Trình độ<select name="level" defaultValue={filters.level || ''} disabled={!metadataReady}><option value="">Tất cả trình độ</option>{['A1','A2','B1','B2','C1','C2'].map(value => <option key={value}>{value}</option>)}</select></label><label className="ss-field">Ngôn ngữ tài liệu<select name="language" defaultValue={filters.language || ''} disabled={!metadataReady}><option value="">Tất cả ngôn ngữ</option><option value="EN">Tiếng Anh</option><option value="VI">Tiếng Việt</option><option value="BILINGUAL">Song ngữ</option></select></label><div className="ss-field">Khoảng giá (đ)<div className="ss-filter-price"><label className="ss-sr" htmlFor="min-price">Giá tối thiểu</label><input id="min-price" name="minPrice" type="number" min="0" step="1" defaultValue={filters.minPrice || ''} placeholder="Từ" /><label className="ss-sr" htmlFor="max-price">Giá tối đa</label><input id="max-price" name="maxPrice" type="number" min="0" step="1" defaultValue={filters.maxPrice || ''} placeholder="Đến" /></div></div><label className="ss-check-label"><input name="inStock" type="checkbox" defaultChecked={filters.inStock === 'true'} /> Chỉ sách còn hàng</label>{!metadataReady && <p className="ss-filter-help">Bộ lọc học tập đang được bổ sung. Bạn vẫn có thể tìm theo tên, tác giả và khoảng giá.</p>}<div className="ss-actions"><button className="ss-button" type="submit">Áp dụng</button><button className="ss-text-link" type="button" style={{ border: 0, background: 'none' }} onClick={() => setParams({})}>Xóa lọc</button></div></form></details><section aria-label="Kết quả tìm sách"><div className="ss-catalog-toolbar"><p aria-live="polite">{catalog.isPending ? 'Đang tìm sách…' : `${books.length} cuốn sách`}{filters.search && ` cho “${filters.search}”`}</p><label className="ss-field"><span className="ss-sr">Sắp xếp sách</span><select aria-label="Sắp xếp sách" value={filters.sort || 'newest'} onChange={event => { const next = new URLSearchParams(params); next.set('sort', event.target.value); next.delete('page'); setParams(next); }}><option value="newest">Mới trong tủ sách</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option><option value="title">Tên A–Z</option></select></label></div>{catalog.isPending ? <RequestState loading /> : catalog.isError ? <RequestState error={catalog.error} retry={catalog.refetch} /> : books.length ? <><BookGrid books={books.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} />{pages > 1 && <nav className="ss-pagination" aria-label="Phân trang sách"><button type="button" disabled={page === 1} onClick={() => movePage(page - 1)} aria-label="Trang trước">←</button>{Array.from({ length: pages }, (_, index) => index + 1).map(number => <button key={number} type="button" aria-label={`Trang ${number}`} aria-current={page === number ? 'page' : undefined} onClick={() => movePage(number)}>{number}</button>)}<button type="button" disabled={page === pages} onClick={() => movePage(page + 1)} aria-label="Trang tiếp">→</button></nav>}</> : <RequestState>Thử mở rộng khoảng giá hoặc bỏ bớt bộ lọc. <Link to="/products">Xem toàn bộ tủ sách.</Link></RequestState>}</section></div></div>;
}
