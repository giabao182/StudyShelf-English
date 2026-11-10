import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

function formatVnd(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const d = new Date(dateString);
        return d.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dateString;
    }
}

export default function AdminDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const reduxUser = useSelector((state) => state.user);

    const fetchMetrics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = reduxUser?.access_token || localStorage.getItem('access_token') || localStorage.getItem('token');
            const res = await axios.get(`${process.env.REACT_APP_API_URL}/analytics/dashboard`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            setData(res.data);
            setLastUpdated(new Date());
        } catch (err) {
            console.error('Error fetching dashboard metrics:', err);
            setError(err.response?.data?.error || 'Không thể tải số liệu thống kê doanh số.');
        } finally {
            setLoading(false);
        }
    }, [reduxUser?.access_token]);

    useEffect(() => {
        fetchMetrics();
    }, [fetchMetrics]);

    if (loading && !data) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <div className="ss-skeleton" style={{ height: '80px', marginBottom: '20px' }}></div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div className="ss-skeleton" style={{ height: '120px' }}></div>
                    <div className="ss-skeleton" style={{ height: '120px' }}></div>
                    <div className="ss-skeleton" style={{ height: '120px' }}></div>
                    <div className="ss-skeleton" style={{ height: '120px' }}></div>
                </div>
                <p style={{ color: 'var(--ss-muted)' }}>Đang tải số liệu doanh số & lượt mua...</p>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div role="alert" style={{ padding: '24px', background: '#fceeed', borderRadius: '8px', color: 'var(--ss-danger)', border: '1px solid #f5c6cb' }}>
                <h3 style={{ margin: '0 0 8px' }}>Chưa thể tải dữ liệu báo cáo</h3>
                <p style={{ margin: '0 0 16px' }}>{error}</p>
                <button type="button" onClick={fetchMetrics} className="ss-button" style={{ fontSize: '13px', padding: '6px 14px' }}>
                    Thử lại
                </button>
            </div>
        );
    }

    const { summary, statusStats, topBooks, recentOrders, topKeywords } = data || {};
    const totalOrdersCount = summary?.totalOrders || 1;
    const deliveredCount = summary?.deliveredOrders || 0;
    const deliveredRate = Math.round((deliveredCount / totalOrdersCount) * 100);

    return (
        <div style={{ display: 'grid', gap: '28px' }}>
            {/* TOOLBAR TIÊU ĐỀ & NÚT LÀM MỚI */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h1 style={{ fontSize: '26px', color: 'var(--ss-ink)', margin: 0, fontWeight: 700 }}>
                        📊 Tổng Quan Bán Hàng & Doanh Số
                    </h1>
                    <p style={{ color: 'var(--ss-muted)', fontSize: '13px', margin: '4px 0 0' }}>
                        Theo dõi dữ liệu thực tế, lượt mua, doanh thu và sách bán chạy
                        {lastUpdated && ` • Cập nhật lúc ${lastUpdated.toLocaleTimeString('vi-VN')}`}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchMetrics}
                    disabled={loading}
                    className="ss-button-secondary"
                    style={{
                        padding: '8px 16px',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        border: '1px solid var(--ss-line)',
                        borderRadius: '6px',
                        background: '#ffffff'
                    }}
                >
                    🔄 {loading ? 'Đang làm mới...' : 'Làm mới số liệu'}
                </button>
            </div>

            {/* 4 THẺ METRICS KPI */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '18px'
            }}>
                {/* 1. Tổng doanh số */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '20px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ss-muted)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                        <span>Tổng Doanh Thu</span>
                        <span style={{ fontSize: '18px' }}>💰</span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a4d2e', margin: '10px 0 4px' }}>
                        {formatVnd(summary?.totalRevenue)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ss-muted)' }}>
                        Đã hoàn tất: <strong style={{ color: '#2d6a4f' }}>{formatVnd(summary?.completedRevenue)}</strong>
                    </div>
                </div>

                {/* 2. Tổng đơn hàng */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '20px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ss-muted)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                        <span>Lượt Mua & Đơn Hàng</span>
                        <span style={{ fontSize: '18px' }}>📦</span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--ss-ink)', margin: '10px 0 4px' }}>
                        {summary?.totalOrders || 0} đơn hàng
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ss-muted)' }}>
                        Giao thành công: <strong style={{ color: '#137333' }}>{deliveredCount}</strong> ({deliveredRate}%)
                    </div>
                </div>

                {/* 3. Tổng số sách đã bán */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '20px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ss-muted)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                        <span>Sách Đã Bán Ra</span>
                        <span style={{ fontSize: '18px' }}>📚</span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--ss-ink)', margin: '10px 0 4px' }}>
                        {summary?.totalBooksSold || 0} cuốn
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ss-muted)' }}>
                        Giá trị TB/đơn: <strong>{formatVnd(summary?.avgOrderValue)}</strong>
                    </div>
                </div>

                {/* 4. Khách hàng */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '20px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ss-muted)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                        <span>Khách Hàng Đã Mua</span>
                        <span style={{ fontSize: '18px' }}>👥</span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--ss-ink)', margin: '10px 0 4px' }}>
                        {summary?.totalCustomers || 0} khách hàng
                    </div>
                    <div style={{ fontSize: '12px', color: '#137333' }}>
                        Tỷ lệ đơn hủy: <strong>{Math.round(((summary?.canceledOrders || 0) / totalOrdersCount) * 100)}%</strong>
                    </div>
                </div>
            </div>

            {/* TRẠNG THÁI ĐƠN HÀNG & PHỄU THỐNG KÊ */}
            <div style={{
                background: '#ffffff',
                border: '1px solid var(--ss-line)',
                borderRadius: '10px',
                padding: '22px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
            }}>
                <h2 style={{ fontSize: '18px', color: 'var(--ss-ink)', marginBottom: '16px', fontWeight: 600 }}>
                    Phân Bổ Tình Trạng Đơn Hàng
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    {statusStats?.map((s) => {
                        const isDelivered = s.status === 'delivered';
                        const isConfirmed = s.status === 'confirmed';
                        const isCanceled = s.status === 'canceled';

                        const color = isDelivered ? '#137333' : isConfirmed ? '#b06000' : isCanceled ? '#c5221f' : 'var(--ss-ink)';
                        const bg = isDelivered ? '#e6f4ea' : isConfirmed ? '#fef7e0' : isCanceled ? '#fceeed' : '#f1f3f4';
                        const label = isDelivered ? 'Đã giao hàng' : isConfirmed ? 'Chờ đóng gói/xác nhận' : isCanceled ? 'Đã hủy đơn' : s.status;
                        const pct = Math.round((s.count / totalOrdersCount) * 100);

                        return (
                            <div key={s.status} style={{ padding: '14px', borderRadius: '8px', background: bg, borderLeft: `4px solid ${color}` }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, color }}>{label}</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '6px' }}>
                                    <span style={{ fontSize: '20px', fontWeight: 'bold', color }}>{s.count} đơn</span>
                                    <span style={{ fontSize: '13px', color }}>{pct}%</span>
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--ss-muted)', marginTop: '4px' }}>
                                    {formatVnd(s.revenue)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* TOP SÁCH BÁN CHẠY NHẤT VÀ TỪ KHÓA TÌM KIẾM */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '22px' }}>
                {/* TOP SÁCH BÁN CHẠY */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '22px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <h2 style={{ fontSize: '18px', color: 'var(--ss-ink)', marginBottom: '16px', fontWeight: 600 }}>
                        🔥 Top Tựa Sách Bán Chạy Nhất
                    </h2>
                    <div style={{ display: 'grid', gap: '14px' }}>
                        {topBooks?.map((book, idx) => (
                            <div key={book.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: idx < topBooks.length - 1 ? '1px solid var(--ss-line)' : 'none' }}>
                                <span style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '50%',
                                    background: idx === 0 ? '#f9ab00' : idx === 1 ? '#e0e0e0' : idx === 2 ? '#d7a26b' : '#f1f3f4',
                                    color: idx === 0 ? '#fff' : '#333',
                                    fontWeight: 'bold',
                                    fontSize: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    {idx + 1}
                                </span>
                                {book.coverUrl ? (
                                    <img src={book.coverUrl} alt={book.title} style={{ width: '38px', height: '48px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--ss-line)' }} />
                                ) : (
                                    <div style={{ width: '38px', height: '48px', background: '#eceff1', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>Sách</div>
                                )}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--ss-ink)' }}>
                                        {book.title}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--ss-muted)', marginTop: '2px' }}>
                                        {formatVnd(book.price)} • Tồn kho: <strong>{book.stock}</strong>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                    <div style={{ fontWeight: 'bold', color: '#137333', fontSize: '14px' }}>
                                        {book.totalSold} đã bán
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--ss-muted)' }}>
                                        {formatVnd(book.revenue)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* HÀNH VI TÌM KIẾM & XU HƯỚNG TỪ KHÓA */}
                <div style={{
                    background: '#ffffff',
                    border: '1px solid var(--ss-line)',
                    borderRadius: '10px',
                    padding: '22px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}>
                    <h2 style={{ fontSize: '18px', color: 'var(--ss-ink)', marginBottom: '8px', fontWeight: 600 }}>
                        🔍 Nhu Cầu & Từ Khóa Tìm Kiếm
                    </h2>
                    <p style={{ fontSize: '12px', color: 'var(--ss-muted)', marginBottom: '16px' }}>
                        Các từ khóa được người dùng tìm kiếm nhiều nhất trên hệ thống:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {topKeywords?.length > 0 ? (
                            topKeywords.map((kw, i) => (
                                <span
                                    key={i}
                                    style={{
                                        background: 'var(--ss-tint)',
                                        border: '1px solid var(--ss-line)',
                                        padding: '6px 12px',
                                        borderRadius: '16px',
                                        fontSize: '12px',
                                        color: 'var(--ss-ink)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <strong>{kw.keyword}</strong>
                                    <small style={{ background: '#ffffff', padding: '1px 6px', borderRadius: '10px', color: 'var(--ss-accent)' }}>
                                        {kw.count} lượt
                                    </small>
                                </span>
                            ))
                        ) : (
                            <p style={{ color: 'var(--ss-muted)', fontSize: '13px' }}>Chưa có đủ dữ liệu từ khóa tìm kiếm.</p>
                        )}
                    </div>

                    <div style={{ marginTop: '24px', padding: '14px', borderRadius: '8px', background: '#f7fafc', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ss-ink)', marginBottom: '4px' }}>
                            💡 Đề Xuất Kinh Doanh & Tồn Kho
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--ss-muted)', margin: 0, lineHeight: 1.5 }}>
                            Các tài liệu luyện thi IELTS và truyện tiếng Anh đang có tỷ lệ quan tâm cao nhất. Nên duy trì số lượng tồn kho tối thiểu từ 30 cuốn cho mỗi đầu sách hot.
                        </p>
                    </div>
                </div>
            </div>

            {/* BẢNG ĐƠN HÀNG GẦN ĐÂY */}
            <div style={{
                background: '#ffffff',
                border: '1px solid var(--ss-line)',
                borderRadius: '10px',
                padding: '22px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '18px', color: 'var(--ss-ink)', margin: 0, fontWeight: 600 }}>
                        📋 Đơn Hàng Gần Đây
                    </h2>
                    <span style={{ fontSize: '12px', color: 'var(--ss-muted)' }}>
                        Hiển thị 10 giao dịch mới nhất
                    </span>
                </div>

                <div className="ss-table-wrap">
                    <table className="ss-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Khách hàng</th>
                                <th>Email</th>
                                <th>Ngày đặt</th>
                                <th>Tổng tiền</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders?.map((ord) => {
                                const isDelivered = ord.status === 'delivered';
                                const isConfirmed = ord.status === 'confirmed';
                                const isCanceled = ord.status === 'canceled';

                                const badgeColor = isDelivered ? '#137333' : isConfirmed ? '#b06000' : isCanceled ? '#c5221f' : '#444';
                                const badgeBg = isDelivered ? '#e6f4ea' : isConfirmed ? '#fef7e0' : isCanceled ? '#fceeed' : '#f1f3f4';
                                const statusLabel = isDelivered ? 'Đã giao' : isConfirmed ? 'Đã xác nhận' : isCanceled ? 'Đã hủy' : ord.status;

                                return (
                                    <tr key={ord.orderId}>
                                        <td style={{ fontWeight: 600, color: 'var(--ss-ink)' }}>{ord.orderId}</td>
                                        <td>{ord.customerName}</td>
                                        <td style={{ color: 'var(--ss-muted)' }}>{ord.email}</td>
                                        <td>{formatDate(ord.orderDate)}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--ss-ink)' }}>{formatVnd(ord.totalAmount)}</td>
                                        <td>
                                            <span style={{
                                                display: 'inline-block',
                                                padding: '3px 8px',
                                                borderRadius: '4px',
                                                fontSize: '11px',
                                                fontWeight: 600,
                                                background: badgeBg,
                                                color: badgeColor
                                            }}>
                                                {statusLabel}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
