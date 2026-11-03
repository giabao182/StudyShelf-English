import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ReviewSection from '../../hooks/components/ReviewSection/ReviewSection';
import { PageHeading, RequestState } from '../../components/ui/Storefront';
export default function ReviewPage() { const [params] = useSearchParams(); const id = params.get('bookId'); return <div className="ss-container"><PageHeading title="Đánh giá sách" />{id ? <ReviewSection bookId={id} /> : <RequestState title="Chọn một cuốn sách để xem đánh giá">Bạn có thể mở đánh giá ở trang chi tiết của từng cuốn sách.</RequestState>}</div>; }
