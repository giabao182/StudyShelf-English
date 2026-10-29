import React, { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { FilterOutlined } from '@ant-design/icons';
import httpClient from '../../Services/httpClient';
import { listBooks, getCapabilities, getCatalogTaxonomies } from '../../Services/ProductService';
import { BookGrid, PageHeading, RequestState } from '../../components/ui/Storefront';

const FILTERS = ['search', 'goal', 'skill', 'level', 'language', 'minPrice', 'maxPrice', 'inStock', 'sort'];
const PAGE_SIZE = 12;

function TaxonomyField({ label, name, choices, value, ready, allLabel }) {
    const unavailable = value && !choices.some(item => item.code === value);
    return <label className="ss-field">{label}
        <select key={`${name}:${choices.map(item => item.code).join(',')}`} name={name}
            defaultValue={value || ''} disabled={!ready || !choices.length}>
            <option value="">{allLabel}</option>
            {unavailable && <option value={value} disabled>{ready ? 'Lựa chọn không còn khả dụng' : 'Đang tải lựa chọn…'}</option>}
            {choices.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
        </select>
    </label>;
}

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
    const taxonomies = useQuery({
        queryKey: ['catalog-taxonomies'], enabled: capabilities.data?.learningMetadata === true,
        queryFn: ({ signal }) => getCatalogTaxonomies({ signal }), retry: false, staleTime: 60000,
    });
    const metadataReady = capabilities.data?.learningMetadata === true && taxonomies.isSuccess;
    const taxonomy = taxonomies.data || {};
    const goals = (taxonomy.goals || []).filter(goal => goal.isActive === true);
    const books = catalog.data || [];
    const pages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
    const requestedPage = Number(params.get('page'));
    const page = Math.min(pages, Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);

    useEffect(() => {
        if (!user?.access_token || !filters.search || !catalog.isSuccess) return;
        const key = `${user.id || user.name}:${filters.search}`;
        if (loggedSearch.current === key) return;
        loggedSearch.current = key;
        httpClient.post('/history/search', { searchQuery: filters.search, resultCount: catalog.data.length }).catch(() => {});
    }, [user?.access_token, user?.id, user?.name, filters.search, catalog.isSuccess, catalog.data]);

    useEffect(() => {
        if (catalog.isSuccess && Number.isSafeInteger(requestedPage) && requestedPage > pages) {
            const next = new URLSearchParams(query);
            next.set('page', String(pages));
            setParams(next, { replace: true });
        }
    }, [catalog.isSuccess, requestedPage, pages, query, setParams]);

    const movePage = value => {
        const next = new URLSearchParams(params);
        next.set('page', String(value));
        setParams(next);
    };
    const submit = event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const next = new URLSearchParams();
        FILTERS.filter(key => key !== 'sort').forEach(key => {
            const value = values.get(key);
            if (value) next.set(key, key === 'inStock' ? 'true' : String(value).trim());
        });
        if (filters.sort) next.set('sort', filters.sort);
        setParams(next);
    };
    const filterError = capabilities.isError || taxonomies.isError;

    return <div className="ss-container">
        <PageHeading eyebrow="Find your next chapter" title="Tủ sách cho hành trình của bạn">
            Tìm theo tên, tác giả hoặc ISBN. Kết hợp bộ lọc để chọn tài liệu trong ngân sách của bạn.
        </PageHeading>
        <div className="ss-catalog">
            <details className="ss-filters" open>
                <summary><FilterOutlined aria-hidden="true" /> Bộ lọc sách</summary>
                <form key={query} className="ss-filter-form" onSubmit={submit}>
                    <label className="ss-field">Từ khóa<input name="search" type="search" maxLength="200" defaultValue={filters.search || ''} placeholder="Tên sách, tác giả, ISBN" /></label>
                    <TaxonomyField label="Mục tiêu" name="goal" choices={goals} value={filters.goal} ready={metadataReady} allLabel="Tất cả mục tiêu" />
                    <TaxonomyField label="Kỹ năng" name="skill" choices={taxonomy.skills || []} value={filters.skill} ready={metadataReady} allLabel="Tất cả kỹ năng" />
                    <TaxonomyField label="Trình độ" name="level" choices={taxonomy.levels || []} value={filters.level} ready={metadataReady} allLabel="Tất cả trình độ" />
                    <TaxonomyField label="Ngôn ngữ tài liệu" name="language" choices={taxonomy.languages || []} value={filters.language} ready={metadataReady} allLabel="Tất cả ngôn ngữ" />
                    <div className="ss-field">Khoảng giá (đ)<div className="ss-filter-price">
                        <label className="ss-sr" htmlFor="min-price">Giá tối thiểu</label><input id="min-price" name="minPrice" type="number" min="0" max="99999999" step="1" defaultValue={filters.minPrice || ''} placeholder="Từ" />
                        <label className="ss-sr" htmlFor="max-price">Giá tối đa</label><input id="max-price" name="maxPrice" type="number" min="0" max="99999999" step="1" defaultValue={filters.maxPrice || ''} placeholder="Đến" />
                    </div></div>
                    <label className="ss-check-label"><input name="inStock" type="checkbox" defaultChecked={filters.inStock === 'true'} /> Chỉ sách còn hàng</label>
                    {filterError ? <div className="ss-filter-help" role="status">
                        Chưa tải được bộ lọc học tập. Bạn vẫn có thể tìm theo tên và khoảng giá.
                        <button type="button" className="ss-text-link" onClick={() => capabilities.isError ? capabilities.refetch() : taxonomies.refetch()}>Tải lại bộ lọc</button>
                    </div> : !metadataReady ? <p className="ss-filter-help">Bộ lọc học tập đang được bổ sung. Bạn vẫn có thể tìm theo tên, tác giả và khoảng giá.</p>
                        : !goals.length && <p className="ss-filter-help">Mục tiêu đang được bổ sung. Bạn có thể lọc theo kỹ năng, trình độ và ngôn ngữ.</p>}
                    <div className="ss-actions"><button className="ss-button" type="submit">Áp dụng</button><button className="ss-text-link" type="button" style={{ border: 0, background: 'none' }} onClick={() => setParams({})}>Xóa lọc</button></div>
                </form>
            </details>
            <section aria-label="Kết quả tìm sách">
                <div className="ss-catalog-toolbar">
                    <p aria-live="polite">{catalog.isPending ? 'Đang tìm sách…' : catalog.isError ? 'Chưa thể tải kết quả' : `${books.length} cuốn sách`}{filters.search && ` cho “${filters.search}”`}</p>
                    <label className="ss-field"><span className="ss-sr">Sắp xếp sách</span>
                        <select aria-label="Sắp xếp sách" value={filters.sort || 'newest'} onChange={event => {
                            const next = new URLSearchParams(params); next.set('sort', event.target.value); next.delete('page'); setParams(next);
                        }}><option value="newest">Mới trong tủ sách</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option><option value="title">Tên A–Z</option></select>
                    </label>
                </div>
                {catalog.isPending ? <RequestState loading /> : catalog.isError ? <RequestState error={catalog.error} retry={catalog.refetch} /> : books.length ? <>
                    <BookGrid books={books.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} />
                    {pages > 1 && <nav className="ss-pagination" aria-label="Phân trang sách">
                        <button type="button" disabled={page === 1} onClick={() => movePage(page - 1)} aria-label="Trang trước">←</button>
                        {Array.from({ length: pages }, (_, index) => index + 1).map(number => <button key={number} type="button" aria-label={`Trang ${number}`} aria-current={page === number ? 'page' : undefined} onClick={() => movePage(number)}>{number}</button>)}
                        <button type="button" disabled={page === pages} onClick={() => movePage(page + 1)} aria-label="Trang tiếp">→</button>
                    </nav>}
                </> : <RequestState>Thử mở rộng khoảng giá hoặc bỏ bớt bộ lọc. <Link to="/products">Xem toàn bộ tủ sách.</Link></RequestState>}
            </section>
        </div>
    </div>;
}
