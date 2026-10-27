import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import httpClient from '../../Services/httpClient';
import { listBooks } from '../../Services/ProductService';
import { BookGrid, PageHeading, RequestState } from '../../components/ui/Storefront';

export default function WishlistPage() {
    const user = useSelector(state => state.user);
    const [error, setError] = useState('');
    const lists = useQuery({ queryKey: ['wishlists', user?.id || user?.name], enabled: Boolean(user?.access_token), retry: false, queryFn: async () => {
        const [wishlists, books] = await Promise.all([httpClient.get('/wishlist'), listBooks()]);
        return { groups: wishlists.data, books: new Map(books.map(book => [book.id, book])) };
    } });
    const remove = async (wishlistId, bookId) => {
        setError('');
        try { await httpClient.delete(`/wishlist/${encodeURIComponent(wishlistId)}/book/${encodeURIComponent(bookId)}`); await lists.refetch(); }
        catch (failure) { setError(failure.response?.data?.error || 'Chưa bỏ được sách khỏi danh sách.'); }
    };
    return <div className="ss-container"><PageHeading eyebrow="Saved for later" title="Sách yêu thích">Những cuốn sách bạn muốn quay lại xem.</PageHeading>{!user?.access_token ? <RequestState title="Đăng nhập để xem sách đã lưu"><Link to="/sign-in">Đăng nhập vào tài khoản của bạn.</Link></RequestState> : lists.isPending ? <RequestState loading /> : lists.isError ? <RequestState error={lists.error} retry={lists.refetch} /> : <>{error && <p className="ss-error-text" role="alert">{error}</p>}{lists.data.groups?.map(group => { const visible = (group.Books || []).map(book => lists.data.books.get(String(book.Book_ID))).filter(Boolean); return <section className="ss-section" key={group.Wishlist_ID}><h2>{group.Wishlist_Name || 'Tủ sách đã lưu'}</h2>{visible.length ? <BookGrid books={visible} /> : <p className="ss-muted">Chưa có sách đang được bán trong danh sách này.</p>}<ul style={{ padding: 0, listStyle: 'none' }}>{group.Books?.map(book => <li className="ss-actions" key={book.Book_ID} style={{ justifyContent: 'space-between', paddingBlock: 12, borderBottom: '1px solid var(--ss-line)' }}><span>{book.Title}{!lists.data.books.has(String(book.Book_ID)) && <span className="ss-small ss-muted"> · Hiện chưa được bán</span>}</span><button className="ss-button ss-button-secondary" type="button" onClick={() => remove(group.Wishlist_ID, book.Book_ID)}>Bỏ lưu</button></li>)}</ul></section>; })}{!lists.data.groups?.length && <RequestState title="Bạn chưa lưu cuốn sách nào">Mở một cuốn sách và chọn Lưu vào yêu thích để tạo tủ sách của bạn.</RequestState>}</>}</div>;
}
