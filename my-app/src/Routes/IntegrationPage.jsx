import React from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeading, RequestState } from '../components/ui/Storefront';

// Bao owns registration only. Phong's pages are picked up when their modules are merged.
const pages = process.env.NODE_ENV === 'test' ? null
    : require.context('../pages', true, /\/(LearningProfilePage|RecommendationPage|BundlePage)\.(jsx|js)$/);
const metadata = process.env.NODE_ENV === 'test' ? null
    : require.context('../hooks/components', true, /\/AdminLearningMetadata\.(jsx|js)$/);
export function getMetadataPage() { const key = metadata?.keys()[0]; return key ? metadata(key).default : null; }
export default function IntegrationPage() {
    const { pathname } = useLocation();
    const pageName = pathname.startsWith('/bundles/') ? 'BundlePage' : pathname === '/learning-profile' ? 'LearningProfilePage' : 'RecommendationPage';
    const key = pages?.keys().find(item => new RegExp(`/${pageName}\\.(jsx|js)$`).test(item));
    if (key) { const Page = pages(key).default; return <Page />; }
    return <div className="ss-container"><PageHeading eyebrow="Your learning journey" title={pageName === 'LearningProfilePage' ? 'Hồ sơ học tập của bạn' : 'Chọn sách theo mục tiêu'}>Bắt đầu từ điều bạn muốn cải thiện và ngân sách dành cho tài liệu.</PageHeading><RequestState title="Tư vấn lộ trình sẽ sớm có mặt">Trong lúc chờ, bạn có thể khám phá tủ sách, tìm theo tác giả và chọn khoảng giá phù hợp.</RequestState></div>;
}
