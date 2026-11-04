import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector, useStore } from 'react-redux';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { PageHeading, RequestState } from '../ui/Storefront';
import { listBooks } from '../../Services/ProductService';
import {
  getLearningTaxonomies,
  getLearningProfile,
  saveLearningProfile,
  generateRecommendation,
} from '../../Services/LearningProfileService';
import { readLearningDraft, writeLearningDraft, removeLearningDraft } from '../../Services/learningDrafts';
import AnalyticsService from '../../Services/AnalyticsService';

const initial = { goal: '', level: 'A2', skills: [], language: 'EN', budgetVnd: 500000, availableDays: 60, dailyMinutes: 30, completedBookIds: [] };

function validate(form, taxonomy) {
  const errors = {};
  for (const [field, group] of [['goal', 'goals'], ['level', 'levels'], ['language', 'languages']]) {
    if (!taxonomy[group].some(item => item.code === form[field] && (field !== 'goal' || item.isActive === true))) errors[field] = 'Chọn giá trị đang được hỗ trợ.';
  }
  for (const [field, min, max] of [['budgetVnd', 50000, 20000000], ['availableDays', 1, 365], ['dailyMinutes', 5, 600]]) {
    if (!Number.isInteger(Number(form[field])) || Number(form[field]) < min || Number(form[field]) > max) errors[field] = `Nhập số nguyên từ ${min} đến ${max}.`;
  }
  if (!Array.isArray(form.skills) || !form.skills.length || form.skills.length > 7
    || new Set(form.skills).size !== form.skills.length
    || form.skills.some(code => !taxonomy.skills.some(skill => skill.code === code))) errors.skills = 'Chọn 1–7 kỹ năng hợp lệ.';
  if (!Array.isArray(form.completedBookIds) || form.completedBookIds.length > 100
    || new Set(form.completedBookIds).size !== form.completedBookIds.length
    || form.completedBookIds.some(id => !/^BOK[0-9]{3}$/.test(id))) errors.completedBookIds = 'Tối đa 100 sách đã học, không trùng.';
  return errors;
}

function Editor({ user, recommendation }) {
  const store = useStore();
  const [data, setData] = useState(null), [error, setError] = useState(null), [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState(initial), [errors, setErrors] = useState({}), [busy, setBusy] = useState(false), [notice, setNotice] = useState(null);
  const [lifetime] = useState(() => ({ active: true }));
  const [generatedResult, setGeneratedResult] = useState(null);
  const busyRef = useRef(false);

  const isCurrent = useCallback(() => {
    const active = store.getState().user;
    return lifetime.active && active.id === user.id && active.access_token === user.access_token && active.sessionStatus === 'authenticated';
  }, [lifetime, store, user.id, user.access_token]);

  useEffect(() => {
    lifetime.active = true;
    const controller = new AbortController(); let active = true;
    setError(null);
    Promise.all([
      getLearningTaxonomies({ signal: controller.signal }),
      getLearningProfile({ signal: controller.signal }),
      listBooks({}, { signal: controller.signal })
    ])
      .then(([taxonomy, profile, books]) => {
        if (!active || !isCurrent()) return;
        const draft = readLearningDraft(user.id);
        setForm(draft || profile || { ...initial, goal: taxonomy.goals[0]?.code || '' });
        setData({ taxonomy, books });
      }).catch(error => { if (active && isCurrent()) setError(error); });
    return () => { active = false; lifetime.active = false; controller.abort(); };
  }, [attempt, isCurrent, lifetime, user.id]);

  const change = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next); writeLearningDraft(user.id, next); setErrors({}); setNotice(null);
  };
  const toggle = (field, value) => change(field, form[field].includes(value) ? form[field].filter(item => item !== value) : [...form[field], value]);

  const submit = async generate => {
    if (busyRef.current) return;
    const invalid = validate(form, data.taxonomy); setErrors(invalid);
    if (Object.keys(invalid).length) return;
    const dto = { ...form, budgetVnd: Number(form.budgetVnd), availableDays: Number(form.availableDays), dailyMinutes: Number(form.dailyMinutes) };
    busyRef.current = true; setBusy(true); setNotice(null);
    let generating = false;
    try {
      const saved = await saveLearningProfile(dto);
      if (!isCurrent()) return;
      setForm(saved); removeLearningDraft(user.id);
      AnalyticsService.recordSurveyCompleted({
        metadata: { goal: dto.goal, level: dto.level, budget: dto.budgetVnd }
      });
      if (generate) {
        generating = true;
        const result = await generateRecommendation(saved);
        if (!isCurrent()) return;
        setGeneratedResult(result);
        AnalyticsService.recordRecommendationGenerated({
          sessionId: result?.sessionId,
          bundleId: result?.bundleId,
          metadata: { status: result?.status, bookCount: result?.bookIds?.length }
        });
        setNotice({ text: 'Yêu cầu tạo đề xuất đã được tiếp nhận.' });
      } else {
        setNotice({ text: 'Đã lưu hồ sơ học tập.' });
      }
    } catch (error) {
      if (!isCurrent()) return;
      if (generating && [404, 503].includes(error.response?.status)) {
        setNotice({ text: 'Đã lưu hồ sơ. Chức năng tạo đề xuất đang được hoàn thiện; bạn có thể thử lại sau.' });
      } else {
        setErrors(Object.fromEntries((error.response?.data?.details || []).map(item => [item.field, item.message])));
        setNotice({ error: true, text: error.response?.data?.error || 'Chưa lưu hoặc tạo được đề xuất. Dữ liệu nhập vẫn được giữ.' });
      }
    } finally { busyRef.current = false; if (isCurrent()) setBusy(false); }
  };

  if (error) return <RequestState error={error} retry={() => setAttempt(value => value + 1)} />;
  if (!data) return <RequestState loading />;
  const { taxonomy, books } = data;
  const fieldError = field => errors[field] && <span className="ss-error-text" id={`learning-${field}-error`}>{errors[field]}</span>;
  const select = (field, label, group) => <label className="ss-field">{label}<select value={form[field]} onChange={event => change(field, event.target.value)} aria-invalid={!!errors[field]}>
    <option value="">Chọn {label.toLowerCase()}</option>{taxonomy[group].filter(item => field !== 'goal' || item.isActive === true).map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
  </select>{fieldError(field)}</label>;
  const completedBooks = [...books, ...form.completedBookIds.filter(id => !books.some(book => book.id === id)).map(id => ({ id, title: `Sách ${id} (không còn trong danh mục)` }))];

  return <form className="ss-profile-form" noValidate onSubmit={event => { event.preventDefault(); submit(false); }}>
    {!taxonomy.goals.length && <p role="status">Chưa có mục tiêu học tập sẵn sàng. Vui lòng quay lại sau khi dữ liệu được bổ sung.</p>}
    <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0, display: 'grid', gap: 20 }}>
      {select('goal', 'Mục tiêu', 'goals')}{select('level', 'Trình độ hiện tại', 'levels')}{select('language', 'Ngôn ngữ tài liệu', 'languages')}
      <fieldset><legend>Kỹ năng muốn cải thiện</legend>{taxonomy.skills.map(skill => <label className="ss-check-label" key={skill.code}><input type="checkbox" checked={form.skills.includes(skill.code)} onChange={() => toggle('skills', skill.code)} />{skill.label}</label>)}{fieldError('skills')}</fieldset>
      <label className="ss-field">Ngân sách tiền sách (VND, chưa gồm phí giao hàng)<input type="number" min="50000" max="20000000" step="1" value={form.budgetVnd} onChange={event => change('budgetVnd', event.target.value)} aria-invalid={!!errors.budgetVnd} />{fieldError('budgetVnd')}</label>
      <div className="ss-form-row"><label className="ss-field">Số ngày có thể học<input type="number" min="1" max="365" step="1" value={form.availableDays} onChange={event => change('availableDays', event.target.value)} />{fieldError('availableDays')}</label>
        <label className="ss-field">Số phút học mỗi ngày<input type="number" min="5" max="600" step="1" value={form.dailyMinutes} onChange={event => change('dailyMinutes', event.target.value)} />{fieldError('dailyMinutes')}</label></div>
      <p className="ss-small">Thời gian khả dụng: {Number(form.availableDays) * Number(form.dailyMinutes) || 0} phút. Đây là ước tính, không bảo đảm tăng trình độ.</p>
      <fieldset><legend>Sách tự khai đã học xong (tối đa 100)</legend><p className="ss-small">Đã mua không có nghĩa là đã học xong.</p><div style={{ maxHeight: 220, overflowY: 'auto' }}>{completedBooks.map(book => <label className="ss-check-label" key={book.id}><input type="checkbox" checked={form.completedBookIds.includes(book.id)} onChange={() => toggle('completedBookIds', book.id)} />{book.title}</label>)}</div>{fieldError('completedBookIds')}</fieldset>
      <div className="ss-actions"><button className="ss-button" type="submit" disabled={!taxonomy.goals.length}>Lưu hồ sơ học tập</button>
        {recommendation && <button className="ss-button ss-button-secondary" type="button" disabled={!taxonomy.goals.length} onClick={() => submit(true)}>Tạo đề xuất</button>}</div>
    </fieldset>
    {busy && <p role="status">Đang xử lý hồ sơ học tập…</p>}
    {notice && <p role={notice.error ? 'alert' : 'status'} className="ss-form-feedback">{notice.text}</p>}

    {/* PHONG-15 & PHONG-16: Hiển thị tóm tắt kết quả combo nếu vừa tạo thành công */}
    {generatedResult && generatedResult.result?.bundle && (
      <div style={{ marginTop: 24, padding: 16, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 12px 0' }}>Kết quả đề xuất: {generatedResult.status}</h3>
        <p>Độ bao phủ kỹ năng: <strong>{generatedResult.result.bundle.coveragePercent}%</strong> | Tổng tiền: <strong>{generatedResult.result.bundle.totalPriceVnd.toLocaleString('vi-VN')} đ</strong> | Thời lượng học: <strong>{generatedResult.result.bundle.estimatedMinutes} phút</strong></p>
        <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          {generatedResult.result.bundle.items.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, background: '#fff', borderRadius: 4, border: '1px solid #cbd5e1' }}>
              <div>
                <strong>Bước {item.stepNo}: {item.title || item.id}</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: 13, color: '#64748b' }}>
                  {item.reasons?.join(' · ') || `Điểm phù hợp: ${item.score}/100`}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontWeight: 600 }}>{item.priceVnd?.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>
          ))}
        </div>

        {generatedResult.bundleId && (
          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Link
              to={`/bundles/${generatedResult.bundleId}`}
              style={{
                display: 'inline-block',
                backgroundColor: '#0284c7',
                color: '#fff',
                padding: '10px 18px',
                borderRadius: 6,
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              Xem chi tiết lộ trình & tương tác combo →
            </Link>
          </div>
        )}
      </div>
    )}
  </form>;
}

export default function LearningProfileForm({ recommendation = false }) {
  const user = useSelector(state => state.user), location = useLocation();
  if (!user?.access_token || user.sessionStatus !== 'authenticated') return <Navigate to="/sign-in" replace state={{ from: location.pathname + location.search }} />;
  return <div className="ss-container"><PageHeading title={recommendation ? 'Khảo sát nhu cầu học tập' : 'Hồ sơ học tập'}>Chọn mục tiêu, kỹ năng và thời gian phù hợp. Ngân sách chỉ tính tiền sách.</PageHeading>
    <Editor key={`${user.id}:${user.access_token}`} user={user} recommendation={recommendation} />
  </div>;
}
