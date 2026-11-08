import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation, useParams, Link, useNavigate } from 'react-router-dom';
import { PageHeading, RequestState } from '../../components/ui/Storefront';
import {
  getBundle,
  updateBundle,
  resetBundle,
} from '../../Services/RecommendationService';
import CartService, { addBundleToCart } from '../../Services/CartService';
import AnalyticsService from '../../Services/AnalyticsService';
import BundleSummaryCard from '../../components/recommendation/BundleSummaryCard';
import BundleTimeline from '../../components/recommendation/BundleTimeline';
import AlternativeModal from '../../components/recommendation/AlternativeModal';

function createRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/**
 * PHONG-16, PHONG-17, PHONG-18: BundlePage
 * Trang hiển thị chi tiết Combo đề xuất, Lộ trình học tập, Đổi/Xóa sách và Thêm vào giỏ hàng
 */
export default function BundlePage() {
  const { id: bundleId } = useParams();
  const user = useSelector(state => state.user);
  const location = useLocation();
  const navigate = useNavigate();

  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isModified, setIsModified] = useState(false);

  // Modal đổi sách
  const [targetBook, setTargetBook] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Chống race condition & stale responses (PHONG-17, F05, R01, R02, R03 spec)
  const reqSeqRef = useRef(0);
  const mutationAbortRef = useRef(null);
  const currentBundleIdRef = useRef(bundleId);
  currentBundleIdRef.current = bundleId;
  const actionRequestRef = useRef({ action: null, bundleId: null, selectionKey: null, requestId: null });

  const getActionRequestId = (action, targetBundleId) => {
    const selectionKey = (bundle?.bookIds || bundle?.items?.map(it => it.bookId || it.id) || []).join(',');
    if (
      actionRequestRef.current.action === action &&
      actionRequestRef.current.bundleId === targetBundleId &&
      actionRequestRef.current.selectionKey === selectionKey &&
      actionRequestRef.current.requestId
    ) {
      return actionRequestRef.current.requestId;
    }
    const newId = createRequestId();
    actionRequestRef.current = { action, bundleId: targetBundleId, selectionKey, requestId: newId };
    return newId;
  };

  const clearActionRequest = () => {
    actionRequestRef.current = { action: null, bundleId: null, selectionKey: null, requestId: null };
  };

  const fetchBundle = useCallback(async (signal) => {
    if (!bundleId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getBundle(bundleId, { signal });
      setBundle(data);
      setIsModified((data.selectionVersion || 1) > 1);
      setLoading(false);
    } catch (err) {
      if (!signal?.aborted) {
        setError(err.apiError?.error || 'Không tải được thông tin combo sách.');
        setLoading(false);
      }
    }
  }, [bundleId]);

  useEffect(() => {
    // R01: Reset busy state và notice khi bundleId thay đổi để không kẹt combo mới
    setIsBusy(false);
    setNotice(null);
    setTargetBook(null);
    setIsModalOpen(false);
    clearActionRequest();

    const controller = new AbortController();
    fetchBundle(controller.signal);
    return () => {
      controller.abort();
      if (mutationAbortRef.current) {
        mutationAbortRef.current.abort();
        mutationAbortRef.current = null;
      }
    };
  }, [fetchBundle]);

  // Kiểm tra đăng nhập
  if (!user?.access_token || user.sessionStatus !== 'authenticated') {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />;
  }

  // Đổi sách thay thế (PHONG-17, F05, R01)
  const handleSelectAlternative = async (newBookId) => {
    if (!targetBook || !bundle) return;
    const currentBookIds = bundle.bookIds || bundle.items.map(it => it.bookId || it.id);
    const nextBookIds = currentBookIds.map(id => (id === (targetBook.bookId || targetBook.id) ? newBookId : id));

    if (mutationAbortRef.current) {
      mutationAbortRef.current.abort();
    }
    const mutationController = new AbortController();
    mutationAbortRef.current = mutationController;

    const seq = ++reqSeqRef.current;
    setIsBusy(true);
    setNotice(null);

    try {
      const updated = await updateBundle(bundleId, nextBookIds, { signal: mutationController.signal });
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return; // Bỏ qua nếu bị hủy hoặc có request mới hơn
      if (!updated || updated.bundleId !== currentBundleIdRef.current) return; // F05: Đảm bảo response của combo cũ không ghi đè combo mới

      setBundle(updated);
      setIsModified(true);
      clearActionRequest();
      setIsModalOpen(false);
      setTargetBook(null);
      setNotice({ type: 'success', text: 'Đã cập nhật sách thay thế thành công.' });
    } catch (err) {
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return;
      setNotice({
        type: 'error',
        text: err.apiError?.error || 'Không thể đổi sách vì vi phạm quy tắc ràng buộc của combo.'
      });
    } finally {
      // R01: Luôn giải phóng isBusy cho sequence hiện hành, không bị chặn bởi aborted
      if (seq === reqSeqRef.current) {
        setIsBusy(false);
      }
    }
  };

  // Xóa sách khỏi combo (PHONG-17, F05, R01)
  const handleRemoveBook = async (removeBookId) => {
    if (!bundle) return;
    const currentBookIds = bundle.bookIds || bundle.items.map(it => it.bookId || it.id);
    const nextBookIds = currentBookIds.filter(id => id !== removeBookId);

    if (nextBookIds.length === 0) {
      setNotice({ type: 'error', text: 'Combo phải có ít nhất 1 cuốn sách.' });
      return;
    }

    if (mutationAbortRef.current) {
      mutationAbortRef.current.abort();
    }
    const mutationController = new AbortController();
    mutationAbortRef.current = mutationController;

    const seq = ++reqSeqRef.current;
    setIsBusy(true);
    setNotice(null);

    try {
      const updated = await updateBundle(bundleId, nextBookIds, { signal: mutationController.signal });
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return;
      if (!updated || updated.bundleId !== currentBundleIdRef.current) return; // F05: Kiểm tra đúng bundleId hiện hành

      setBundle(updated);
      setIsModified(true);
      clearActionRequest();
      setNotice({ type: 'success', text: 'Đã xóa sách khỏi lộ trình học tập.' });
    } catch (err) {
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return;
      setNotice({
        type: 'error',
        text: err.apiError?.error || 'Không thể xóa cuốn sách này vì các sách sau cần sách này làm nền tảng.'
      });
    } finally {
      // R01: Luôn giải phóng isBusy cho sequence hiện hành
      if (seq === reqSeqRef.current) {
        setIsBusy(false);
      }
    }
  };

  // Khôi phục combo ban đầu (PHONG-17, F05, R01)
  const handleReset = async () => {
    if (mutationAbortRef.current) {
      mutationAbortRef.current.abort();
    }
    const mutationController = new AbortController();
    mutationAbortRef.current = mutationController;

    const seq = ++reqSeqRef.current;
    setIsBusy(true);
    setNotice(null);

    try {
      const reset = await resetBundle(bundleId, { signal: mutationController.signal });
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return;
      if (!reset || reset.bundleId !== currentBundleIdRef.current) return; // F05: Kiểm tra đúng bundleId hiện hành

      setBundle(reset);
      setIsModified(false);
      clearActionRequest();
      setNotice({ type: 'success', text: 'Đã khôi phục lại combo và lộ trình ban đầu.' });
    } catch (err) {
      if (mutationController.signal.aborted || seq !== reqSeqRef.current) return;
      setNotice({ type: 'error', text: err.apiError?.error || 'Không thể khôi phục combo ban đầu.' });
    } finally {
      // R01: Luôn giải phóng isBusy cho sequence hiện hành
      if (seq === reqSeqRef.current) {
        setIsBusy(false);
      }
    }
  };

  // Thêm toàn bộ combo vào giỏ hàng (PHONG-18, R02, R03)
  const handleAddToCart = async () => {
    if (!bundleId || isBusy) return;
    const targetBundleId = bundleId;

    if (mutationAbortRef.current) {
      mutationAbortRef.current.abort();
    }
    const mutationController = new AbortController();
    mutationAbortRef.current = mutationController;

    const seq = ++reqSeqRef.current;
    setIsBusy(true);
    setNotice(null);

    // R03: Quản lý actionRequestId để giữ nguyên requestId khi retry
    const currentRequestId = getActionRequestId('ADD_TO_CART', targetBundleId);

    try {
      const payload = { bundleId: targetBundleId, requestId: currentRequestId };
      const result = await (CartService?.addBundleToCart ? CartService.addBundleToCart(payload) : addBundleToCart(payload));

      // R02: Kiểm tra scope bundleId và abort signal trước khi cập nhật state
      if (currentBundleIdRef.current !== targetBundleId || mutationController.signal.aborted || seq !== reqSeqRef.current) {
        return;
      }

      // R03: Xóa requestId đã hoàn tất để lần sau sinh ID mới
      clearActionRequest();

      AnalyticsService.recordBundleAccepted({
        sessionId: bundle?.sessionId,
        bundleId: targetBundleId,
        metadata: { action: 'ADD_TO_CART', count: result.count || bundle?.items?.length }
      });
      setNotice({
        type: 'success',
        text: result.message || `Đã thêm toàn bộ ${result.count || bundle?.items?.length} cuốn sách vào giỏ hàng!`,
        actionLink: '/cart',
        actionText: 'Xem giỏ hàng →'
      });
    } catch (err) {
      if (currentBundleIdRef.current !== targetBundleId || mutationController.signal.aborted || seq !== reqSeqRef.current) {
        return;
      }
      setNotice({
        type: 'error',
        text: err.apiError?.error || 'Không thể thêm combo vào giỏ hàng. Vui lòng thử lại sau.'
      });
    } finally {
      if (seq === reqSeqRef.current) {
        setIsBusy(false);
      }
    }
  };

  // Mua ngay - Nạp combo vào giỏ hàng trước khi chuyển hướng sang /orders (F04, R02, R03)
  const handleBuyNow = async () => {
    if (!bundle || isBusy) return;
    const targetBundleId = bundle.bundleId || bundleId;

    if (mutationAbortRef.current) {
      mutationAbortRef.current.abort();
    }
    const mutationController = new AbortController();
    mutationAbortRef.current = mutationController;

    const seq = ++reqSeqRef.current;
    setIsBusy(true);
    setNotice(null);

    // R03: Giữ nguyên requestId khi retry thao tác mua ngay
    const currentRequestId = getActionRequestId('BUY_NOW', targetBundleId);

    try {
      const payload = { bundleId: targetBundleId, requestId: currentRequestId };
      if (CartService?.addBundleToCart) {
        await CartService.addBundleToCart(payload);
      } else {
        await addBundleToCart(payload);
      }

      // R02: Chặn navigate nếu người dùng đã chuyển sang combo khác hoặc unmount
      if (currentBundleIdRef.current !== targetBundleId || mutationController.signal.aborted || seq !== reqSeqRef.current) {
        return;
      }

      // R03: Xóa requestId sau khi thành công
      clearActionRequest();

      AnalyticsService.recordBundleAccepted({
        sessionId: bundle?.sessionId,
        bundleId: targetBundleId,
        metadata: { action: 'BUY_NOW', count: bundle?.items?.length }
      });

      navigate('/orders');
    } catch (err) {
      if (currentBundleIdRef.current !== targetBundleId || mutationController.signal.aborted || seq !== reqSeqRef.current) {
        return;
      }
      setNotice({
        type: 'error',
        text: err.apiError?.error || 'Không thể tiến hành thanh toán combo lúc này. Vui lòng thử lại sau.'
      });
    } finally {
      if (seq === reqSeqRef.current) {
        setIsBusy(false);
      }
    }
  };

  return (
    <div className="ss-container" style={{ maxWidth: 960, margin: '0 auto', padding: '32px 16px' }}>
      <PageHeading eyebrow="Lộ trình học tập cá nhân hóa" title="Chi tiết Combo sách đề xuất">
        Lộ trình từng bước được tối ưu dựa trên mục tiêu, trình độ và kỹ năng bạn đã chọn.
      </PageHeading>

      {/* Thông báo tương tác */}
      {notice && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 8,
          marginBottom: 20,
          backgroundColor: notice.type === 'error' ? '#fef2f2' : '#f0fdf4',
          border: `1px solid ${notice.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
          color: notice.type === 'error' ? '#b91c1c' : '#15803d',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10
        }}>
          <span>{notice.text}</span>
          {notice.actionLink && (
            <Link
              to={notice.actionLink}
              style={{
                color: '#15803d',
                fontWeight: 700,
                textDecoration: 'underline'
              }}
            >
              {notice.actionText}
            </Link>
          )}
        </div>
      )}

      {loading && (
        <RequestState title="Đang tải lộ trình học...">
          Hệ thống đang chuẩn bị dữ liệu chi tiết cho bạn.
        </RequestState>
      )}

      {error && !loading && (
        <RequestState title="Không tìm thấy combo">
          {error}
          <div style={{ marginTop: 16 }}>
            <Link to="/recommendations" style={{ color: '#0284c7', fontWeight: 600 }}>
              Quay lại khảo sát nhu cầu học tập
            </Link>
          </div>
        </RequestState>
      )}

      {!loading && !error && bundle && (
        <>
          {/* Card tóm tắt và các nút hành động */}
          <BundleSummaryCard
            bundle={bundle}
            isModified={isModified}
            isBusy={isBusy}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onReset={handleReset}
          />

          {/* Timeline các bước học tập */}
          <BundleTimeline
            items={bundle.items || []}
            isBusy={isBusy}
            onOpenAlternative={(book) => {
              setTargetBook(book);
              setIsModalOpen(true);
            }}
            onRemoveBook={handleRemoveBook}
          />

          {/* Modal đổi sách thay thế */}
          <AlternativeModal
            bundleId={bundleId}
            targetBook={targetBook}
            isOpen={isModalOpen}
            isBusy={isBusy}
            onClose={() => {
              setIsModalOpen(false);
              setTargetBook(null);
            }}
            onSelectAlternative={handleSelectAlternative}
          />
        </>
      )}
    </div>
  );
}

