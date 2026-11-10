import React, { useEffect, useState } from 'react';
import { getAlternatives } from '../../Services/RecommendationService';

/**
 * PHONG-17: AlternativeModal
 * Modal gợi ý sách thay thế tương đương kỹ năng cho một cuốn sách trong combo
 */
export default function AlternativeModal({
  bundleId,
  targetBook,
  isOpen,
  onClose,
  onSelectAlternative,
  isBusy,
}) {
  const [loading, setLoading] = useState(false);
  const [alternatives, setAlternatives] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !targetBook || !bundleId) return;

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getAlternatives(bundleId, targetBook.bookId, { signal: controller.signal })
      .then(data => {
        setAlternatives(data.alternatives || []);
        setLoading(false);
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.apiError?.error || 'Không tải được danh sách sách thay thế.');
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isOpen, targetBook, bundleId]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '16px'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: 12,
        maxWidth: 600,
        width: '100%',
        maxHeight: '85vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>Chọn sách thay thế</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: 13, color: '#64748b' }}>
              Thay thế cho cuốn: <strong>{targetBook.title}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 22,
              color: '#94a3b8',
              cursor: 'pointer',
              padding: 4
            }}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}>
              Đang tìm sách thay thế phù hợp kỹ năng...
            </div>
          )}

          {error && (
            <div style={{ padding: 12, backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 8, fontSize: 14 }}>
              {error}
            </div>
          )}

          {!loading && !error && alternatives.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}>
              Không có cuốn sách nào khác trong kho phù hợp thay thế cho sách này.
            </div>
          )}

          {!loading && !error && alternatives.length > 0 && (
            <div style={{ display: 'grid', gap: 12 }}>
              {alternatives.map(alt => {
                const bookId = alt.id || alt.book?.id;
                const title = alt.title || alt.book?.title || bookId;
                const priceVnd = alt.priceVnd ?? alt.book?.priceVnd ?? alt.price ?? 0;
                const score = alt.score ?? alt.book?.score;
                const skills = alt.skills || alt.sharedSkills || alt.book?.learning?.skills || [];
                const diff = alt.priceDifferenceVnd;
                const reasons = alt.reasons || alt.book?.reasons || [];

                return (
                  <div
                    key={bookId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#f8fafc',
                      gap: 12
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 15 }}>
                        {title}
                      </div>
                      <div style={{ fontSize: 13, color: '#0f766e', marginTop: 4 }}>
                        Kỹ năng tương đồng: {skills.length ? skills.join(', ') : 'Chung mục tiêu'}
                      </div>
                      <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                        Giá: <strong>{priceVnd.toLocaleString('vi-VN')} đ</strong>
                        {diff !== undefined && diff !== 0 && (
                          <span style={{ marginLeft: 6, color: diff > 0 ? '#b91c1c' : '#15803d' }}>
                            ({diff > 0 ? `+${diff.toLocaleString('vi-VN')}` : diff.toLocaleString('vi-VN')} đ)
                          </span>
                        )}
                        {score !== undefined && score !== null && ` · Điểm phù hợp: ${score}/100`}
                      </div>
                      {reasons?.length > 0 && (
                        <div style={{ fontSize: 12, color: '#0369a1', marginTop: 3 }}>
                          💡 {reasons.slice(0, 2).join(' · ')}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onSelectAlternative(bookId)}
                      style={{
                        backgroundColor: '#0284c7',
                        color: '#ffffff',
                        border: 'none',
                        padding: '8px 14px',
                        borderRadius: 6,
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: isBusy ? 'not-allowed' : 'pointer'
                      }}
                    >
                      Chọn sách này
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'flex-end',
          backgroundColor: '#f8fafc'
        }}>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              color: '#475569',
              fontSize: 14,
              cursor: 'pointer'
            }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

