import React from 'react';
import { Link } from 'react-router-dom';

/**
 * PHONG-16, PHONG-17, PHONG-18: BundleSummaryCard
 * Thẻ tóm tắt thông số combo, tiến độ lộ trình và các nút hành động
 */
export default function BundleSummaryCard({
  bundle,
  isModified,
  isBusy,
  onAddToCart,
  onBuyNow,
  onReset,
}) {
  const summary = bundle?.summary || {};
  const status = bundle?.status || 'COMPLETE';
  const coveragePercent = summary.coveragePercent ?? 0;
  const totalPriceVnd = summary.totalPriceVnd ?? 0;
  const estimatedMinutes = summary.estimatedMinutes ?? 0;
  const bookCount = bundle?.items?.length ?? 0;

  const statusBadge = () => {
    if (status === 'COMPLETE') {
      return (
        <span style={{
          backgroundColor: '#dcfce7',
          color: '#166534',
          padding: '4px 12px',
          borderRadius: 16,
          fontWeight: 600,
          fontSize: 14
        }}>
          ✓ Hoàn chỉnh (100% mục tiêu)
        </span>
      );
    }
    if (status === 'PARTIAL') {
      return (
        <span style={{
          backgroundColor: '#fef3c7',
          color: '#92400e',
          padding: '4px 12px',
          borderRadius: 16,
          fontWeight: 600,
          fontSize: 14
        }}>
          ⚠ Khả thi một phần ({coveragePercent}%)
        </span>
      );
    }
    return (
      <span style={{
        backgroundColor: '#fee2e2',
        color: '#991b1b',
        padding: '4px 12px',
        borderRadius: 16,
        fontWeight: 600,
        fontSize: 14
      }}>
        ✕ Chưa tìm được combo phù hợp
      </span>
    );
  };

  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: 12,
      padding: '24px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      marginBottom: '28px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: '#1e293b' }}>Tổng quan combo học tập</h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: 14 }}>
            Mã combo: <code>{bundle?.bundleId}</code> {isModified && <span style={{ color: '#0284c7', fontWeight: 600 }}>(Đã chỉnh sửa)</span>}
          </p>
        </div>
        <div>
          {statusBadge()}
        </div>
      </div>

      {status === 'PARTIAL' && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#fffbeb',
          border: '1px solid #fef08a',
          borderRadius: 8,
          marginBottom: 16,
          fontSize: 14,
          color: '#854d0e'
        }}>
          <strong>Lưu ý:</strong> Combo hiện tại mới bao phủ một phần mục tiêu ({coveragePercent}%). Để đạt 100%, bạn có thể tăng thêm ngân sách hoặc chọn ít kỹ năng hơn trong bài khảo sát.
        </div>
      )}

      {/* Thanh tiến độ bao phủ kỹ năng */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
          <span style={{ fontWeight: 500, color: '#334155' }}>Độ bao phủ kỹ năng yêu cầu</span>
          <span style={{ fontWeight: 700, color: '#0f766e' }}>{coveragePercent}%</span>
        </div>
        <div style={{ width: '100%', height: 10, backgroundColor: '#f1f5f9', borderRadius: 5, overflow: 'hidden' }}>
          <div style={{
            width: `${Math.min(100, Math.max(0, coveragePercent))}%`,
            height: '100%',
            backgroundColor: coveragePercent >= 100 ? '#10b981' : '#f59e0b',
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

      {/* Chỉ số KPI */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 16,
        padding: '16px',
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        marginBottom: 24
      }}>
        <div>
          <span style={{ fontSize: 13, color: '#64748b' }}>Tổng số sách</span>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginTop: 2 }}>
            {bookCount} cuốn
          </div>
        </div>
        <div>
          <span style={{ fontSize: 13, color: '#64748b' }}>Tổng thời lượng học</span>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginTop: 2 }}>
            {estimatedMinutes} phút <span style={{ fontSize: 13, fontWeight: 400, color: '#64748b' }}>(~{Math.round(estimatedMinutes / 60)} giờ)</span>
          </div>
        </div>
        <div>
          <span style={{ fontSize: 13, color: '#64748b' }}>Tổng tiền combo</span>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#0284c7', marginTop: 2 }}>
            {totalPriceVnd.toLocaleString('vi-VN')} đ
          </div>
        </div>
      </div>

      <div style={{ fontSize: 13, color: '#94a3b8', fontStyle: 'italic', marginBottom: 20 }}>
        * Giá hiển thị là giá bìa sách tham khảo tại thời điểm đề xuất, chưa bao gồm phí vận chuyển (nếu có).
      </div>

      {/* Hành động */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Nút Mua ngay -> Chuyển thẳng tới trang Thanh toán (/orders) giống Shopee */}
        <button
          type="button"
          disabled={isBusy || bookCount === 0}
          onClick={onBuyNow}
          style={{
            backgroundColor: '#ea580c',
            color: '#ffffff',
            padding: '10px 22px',
            borderRadius: 8,
            border: 'none',
            fontWeight: 700,
            cursor: isBusy || bookCount === 0 ? 'not-allowed' : 'pointer',
            opacity: isBusy || bookCount === 0 ? 0.6 : 1,
            boxShadow: '0 2px 4px rgba(234, 88, 12, 0.25)',
            transition: 'background-color 0.2s ease'
          }}
        >
          {isBusy ? 'Đang xử lý...' : '⚡ Mua ngay (Thanh toán)'}
        </button>

        {/* Nút Thêm vào giỏ hàng */}
        <button
          type="button"
          disabled={isBusy || bookCount === 0}
          onClick={onAddToCart}
          style={{
            backgroundColor: '#f0f9ff',
            color: '#0284c7',
            padding: '10px 18px',
            borderRadius: 8,
            border: '1px solid #bae6fd',
            fontWeight: 600,
            cursor: isBusy || bookCount === 0 ? 'not-allowed' : 'pointer',
            opacity: isBusy || bookCount === 0 ? 0.6 : 1,
            transition: 'background-color 0.2s ease'
          }}
        >
          {isBusy ? 'Đang xử lý...' : '🛒 Thêm toàn bộ combo vào giỏ hàng'}
        </button>

        {isModified && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onReset}
            style={{
              backgroundColor: '#f1f5f9',
              color: '#475569',
              padding: '10px 18px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontWeight: 500,
              cursor: isBusy ? 'not-allowed' : 'pointer'
            }}
          >
            ↺ Khôi phục combo ban đầu
          </button>
        )}

        <Link
          to="/recommendations"
          style={{
            color: '#64748b',
            textDecoration: 'none',
            fontSize: 14,
            marginLeft: 'auto',
            padding: '8px 12px'
          }}
        >
          ✎ Khảo sát lại nhu cầu
        </Link>
      </div>
    </div>
  );
}

