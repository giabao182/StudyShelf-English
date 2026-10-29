import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import httpClient from '../../Services/httpClient';
import { listBooks } from '../../Services/ProductService';
import { PageHeading, RequestState } from '../../components/ui/Storefront';

const date = value => Number.isNaN(Date.parse(value)) ? 'Chưa có thời gian' : new Date(value).toLocaleString('vi-VN');
export default function HistoryPage() {
    const user = useSelector(state => state.user);
    const history = useQuery({ queryKey: ['catalog-history', user?.id || user?.name], enabled: Boolean(user?.access_token), retry: false, queryFn: async () => {
        const [views, searches, books] = await Promise.all([httpClient.get('/history/browsing'), httpClient.get('/history/search'), listBooks()]);
        return { views: Array.isArray(views.data) ? views.data : [], searches: Array.isArray(searches.data) ? searches.data : searches.data.data || [], visibleIds: new Set(books.map(book => book.id)) };
    } });
    return <div className="ss-container"><PageHeading eyebrow="Pick up where you left off" title="Lịch sử khám phá">Quay lại những cuốn sách và từ khóa bạn đã xem.</PageHeading>{!user?.access_token ? <RequestState title="Đăng nhập để xem lịch sử"><Link to="/sign-in">Đăng nhập vào tài khoản của bạn.</Link></RequestState> : history.isPending ? <RequestState loading /> : history.isError ? <RequestState error={history.error} retry={history.refetch} /> : <><section className="ss-section"><h2>Sách đã xem</h2><div className="ss-table-wrap"><table className="ss-table"><thead><tr><th scope="col">Sách</th><th scope="col">Thời gian</th></tr></thead><tbody>{history.data.views.map(view => <tr key={view.Browsing_ID}><td>{history.data.visibleIds.has(String(view.Book_ID)) ? <Link to={`/product-details/${encodeURIComponent(view.Book_ID)}`}>{view.Title}</Link> : <span>{view.Title} <span className="ss-muted">· Hiện chưa được bán</span></span>}</td><td>{date(view.View_date)}</td></tr>)}{!history.data.views.length && <tr><td colSpan="2">Bạn chưa có lịch sử xem sách.</td></tr>}</tbody></table></div></section><section className="ss-section"><h2>Từ khóa đã tìm</h2><div className="ss-table-wrap"><table className="ss-table"><thead><tr><th scope="col">Từ khóa</th><th scope="col">Thời gian</th></tr></thead><tbody>{history.data.searches.map(search => <tr key={search.Search_ID}><td><Link to={`/products?${new URLSearchParams({ search: search.Search_query })}`}>{search.Search_query}</Link></td><td>{date(search.Search_date)}</td></tr>)}{!history.data.searches.length && <tr><td colSpan="2">Bạn chưa có lịch sử tìm kiếm.</td></tr>}</tbody></table></div></section></>}</div>;
}
