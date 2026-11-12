import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRightOutlined, BookOutlined, CompassOutlined, WalletOutlined } from '@ant-design/icons';
import { listBooks } from '../../Services/ProductService';
import { BookGrid, RequestState } from '../../components/ui/Storefront';

export default function HomePage() {
    const books = useQuery({ queryKey: ['catalog', { sort: 'newest' }], queryFn: ({ signal }) => listBooks({ sort: 'newest' }, { signal }), retry: false });

    // Prioritize the 4 iconic English learning books matching the video & user's preferred showcase
    const featuredBooks = useMemo(() => {
        if (!books.data?.length) return [];
        const list = [...books.data];
        const pick = (predicate) => {
            const index = list.findIndex(predicate);
            return index !== -1 ? list.splice(index, 1)[0] : null;
        };

        const ielts = pick(b => (b.title || '').toUpperCase().includes('IELTS 18') || (b.title || '').toUpperCase().includes('IELTS'));
        const murphy = pick(b => (b.title || '').toUpperCase().includes('GRAMMAR IN USE') || (b.title || '').toUpperCase().includes('MURPHY'));
        const oxford = pick(b => (b.title || '').toUpperCase().includes('WORD SKILLS') || (b.title || '').toUpperCase().includes('OXFORD'));
        const dest = pick(b => (b.title || '').toUpperCase().includes('DESTINATION') || (b.title || '').toUpperCase().includes('VOCABULARY'));

        const top4 = [ielts, murphy, oxford, dest].filter(Boolean);
        return [...top4, ...list].slice(0, 8);
    }, [books.data]);

    return (
        <div className="ss-container">
            {/* 1. Core Value Hero - Displayed First */}
            <section className="ss-hero">
                <div>
                    <p className="ss-eyebrow">A little reading. A little progress.</p>
                    <h1>Chọn đúng sách.<br />Học theo cách của bạn.</h1>
                    <p className="ss-hero-description">Tìm tài liệu tiếng Anh theo mục tiêu, trình độ và ngân sách. Một tủ sách được chọn kỹ, cho hành trình học của riêng bạn.</p>
                    <div className="ss-actions">
                        <Link className="ss-button" to="/products">Khám phá tủ sách <ArrowRightOutlined aria-hidden="true" /></Link>
                        <Link className="ss-text-link" to="/recommendations">Chọn sách theo mục tiêu</Link>
                    </div>
                    <p className="ss-hero-footnote">Từ nền tảng đầu tiên đến mục tiêu tiếp theo.</p>
                </div>
                <div className="ss-hero-art" aria-hidden="true">
                    <div className="ss-art-book"><small>BUILD YOUR<br />FOUNDATION</small>Grammar<small>ONE CHAPTER AT A TIME</small></div>
                    <div className="ss-art-book"><small>WORDS FOR<br />YOUR WORLD</small>Vocabulary<small>LEARN. CONNECT. REPEAT.</small></div>
                    <div className="ss-art-book"><small>MAKE IT<br />A HABIT</small>Practice<small>YOUR NEXT CHAPTER</small></div>
                    <span className="ss-hero-caption">Your shelf. Your next chapter.</span>
                </div>
            </section>

            {/* 2. 3 Pillars */}
            <section className="ss-benefits" aria-label="Cách chọn sách">
                <div className="ss-benefit">
                    <CompassOutlined aria-hidden="true" />
                    <div>
                        <h3>Bắt đầu từ mục tiêu</h3>
                        <p>Chọn tài liệu cho điều bạn muốn cải thiện.</p>
                    </div>
                </div>
                <div className="ss-benefit">
                    <WalletOutlined aria-hidden="true" />
                    <div>
                        <h3>Chủ động ngân sách</h3>
                        <p>Xem giá rõ ràng và cân đối trước khi mua.</p>
                    </div>
                </div>
                <div className="ss-benefit">
                    <BookOutlined aria-hidden="true" />
                    <div>
                        <h3>Học theo từng bước</h3>
                        <p>Tìm hiểu kỹ năng và vai trò của từng cuốn sách.</p>
                    </div>
                </div>
            </section>

            {/* 3. Top Goals CTA Banner */}
            <section className="ss-goals-banner" aria-label="Khảo sát mục tiêu học tập">
                <div className="ss-goals-banner-content">
                    <h2>Bạn đang hướng đến mục tiêu nào?</h2>
                    <p>
                        Làm bài khảo sát 1 phút để nhận combo sách tối ưu kèm lộ trình 4 giai đoạn chuẩn CEFR dành riêng cho bạn.
                    </p>
                </div>
                <Link className="ss-button ss-button-glow" to="/recommendations">
                    Làm khảo sát ngay <ArrowRightOutlined aria-hidden="true" />
                </Link>
            </section>

            {/* 4. Catalog Section */}
            <section className="ss-section">
                <div className="ss-section-title">
                    <div>
                        <p className="ss-eyebrow">EXPLORE THE SHELF</p>
                        <h2>Mới trong tủ sách</h2>
                    </div>
                    <Link className="ss-text-link" to="/products">
                        Xem tất cả {books.data?.length ? `${books.data.length} đầu sách` : '94 đầu sách'} <ArrowRightOutlined aria-hidden="true" />
                    </Link>
                </div>
                {books.isPending ? (
                    <RequestState loading />
                ) : books.isError ? (
                    <RequestState error={books.error} retry={books.refetch} />
                ) : featuredBooks.length ? (
                    <BookGrid books={featuredBooks} preferMockup={true} />
                ) : (
                    <RequestState title="Tủ sách đang được bổ sung">Ghé lại sau để khám phá những đầu sách mới.</RequestState>
                )}
            </section>

            {/* 5. Intentions Grid */}
            <section className="ss-section">
                <div className="ss-section-title">
                    <div>
                        <p className="ss-eyebrow">START WITH YOUR INTENTION</p>
                        <h2>Bạn đang hướng đến điều gì?</h2>
                    </div>
                </div>
                <div className="ss-goals">
                    <Link className="ss-goal" to="/recommendations">
                        <h3>Xây nền tảng vững vàng <ArrowRightOutlined aria-hidden="true" /></h3>
                        <p>Ngữ pháp, từ vựng và thói quen tự học.</p>
                    </Link>
                    <Link className="ss-goal" to="/recommendations">
                        <h3>Chuẩn bị cho kỳ thi <ArrowRightOutlined aria-hidden="true" /></h3>
                        <p>Khám phá tài liệu theo mục tiêu luyện thi.</p>
                    </Link>
                    <Link className="ss-goal" to="/products">
                        <h3>Tự chọn hành trình <ArrowRightOutlined aria-hidden="true" /></h3>
                        <p>Tìm cuốn sách bạn cần theo tên, tác giả và giá.</p>
                    </Link>
                </div>
            </section>
        </div>
    );
}
