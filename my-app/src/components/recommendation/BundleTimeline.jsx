import React from 'react';

/**
 * PHONG-16, PHONG-17: BundleTimeline
 * Hiển thị lộ trình học tập từng bước (Kahn topological sort) kèm nút đổi/xóa sách
 */
export default function BundleTimeline({
  items = [],
  onOpenAlternative,
  onRemoveBook,
  isBusy,
}) {
  if (!items || items.length === 0) {
    return (
      <div style={{
        padding: '32px',
        textAlign: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        border: '1px dashed #cbd5e1',
        color: '#64748b'
      }}>
        Chưa có sách nào trong combo này. Bạn có thể nhấn <strong>"Khôi phục combo ban đầu"</strong> hoặc quay lại khảo sát để tạo combo mới.
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ fontSize: 18, color: '#1e293b', marginBottom: 16 }}>
        Lộ trình học tập đề xuất ({items.length} bước)
      </h3>

      <div style={{ display: 'grid', gap: 16 }}>
        {items.map((item, index) => (
          <div
            key={item.bookId || item.id}
            style={{
              display: 'flex',
              flexDirection: 'row',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '16px 20px',
              gap: 16,
              alignItems: 'flex-start',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              position: 'relative'
            }}
          >
            {/* Step badge */}
            <div style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 15,
              flexShrink: 0,
              marginTop: 2
            }}>
              {item.stepNo || (index + 1)}
            </div>

            {/* Book Details */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#0284c7', display: 'block', marginBottom: 2 }}>
                    Bước {item.stepNo || (index + 1)}
                  </span>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: 16, color: '#0f172a' }}>
                    {item.title || item.bookId}
                  </h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    {item.reasons && item.reasons.map((r, i) => (
                      <span
                        key={i}
                        style={{
                          backgroundColor: '#e0f2fe',
                          color: '#0369a1',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 12,
                          fontWeight: 500
                        }}
                      >
                        {r}
                      </span>
                    ))}
                    {item.score && (
                      <span style={{
                        backgroundColor: '#f1f5f9',
                        color: '#475569',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 12
                      }}>
                        Điểm phù hợp: {item.score}/100
                      </span>
                    )}
                  </div>
                </div>

                {/* Price */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#0284c7' }}>
                    {item.priceVnd?.toLocaleString('vi-VN')} đ
                  </div>
                  {item.estimatedMinutes && (
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      ⏱ ~{item.estimatedMinutes} phút
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons: Đổi sách khác / Xóa sách */}
              <div style={{
                display: 'flex',
                gap: 12,
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px solid #f1f5f9'
              }}>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onOpenAlternative(item)}
                  style={{
                    backgroundColor: 'transparent',
                    border: '1px solid #cbd5e1',
                    color: '#0284c7',
                    padding: '6px 12px',
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: isBusy ? 'not-allowed' : 'pointer'
                  }}
                >
                  ⇄ Đổi sách khác
                </button>

                <button
                  type="button"
                  disabled={isBusy || items.length <= 1}
                  onClick={() => onRemoveBook(item.bookId || item.id)}
                  title={items.length <= 1 ? 'Combo phải có ít nhất 1 cuốn sách' : 'Xóa cuốn sách này khỏi combo'}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: items.length <= 1 ? '#94a3b8' : '#ef4444',
                    padding: '6px 12px',
                    fontSize: 13,
                    cursor: isBusy || items.length <= 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  ✕ Xóa sách này
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
