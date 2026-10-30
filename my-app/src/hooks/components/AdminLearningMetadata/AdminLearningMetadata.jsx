import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector, useStore } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { listAdminBooks } from '../../../Services/ProductService';
import { getAdminTaxonomies, getLearningMetadata, saveLearningMetadata } from '../../../Services/LearningMetadataService';
import { RequestState } from '../../../components/ui/Storefront';

const empty = { levelMin:'A1',levelMax:'A2',goals:[],skills:[],topics:[],stage:'FOUNDATION',role:'COURSEBOOK',estimatedMinutes:300,language:'EN',prerequisiteBookIds:[],isRecommendable:true };
function MetadataFields({ bookId, books, taxonomy, user }) {
  const store = useStore(), busyRef = useRef(false);
  const [lifetime] = useState(() => ({ active: true }));
  const [form,setForm] = useState(null), [loadError,setLoadError] = useState(null), [attempt,setAttempt] = useState(0);
  const [errors,setErrors] = useState({}), [notice,setNotice] = useState(null), [busy,setBusy] = useState(false);
  const isCurrent = useCallback(() => {
    const active = store.getState().user;
    return lifetime.active && active.id === user.id && active.access_token === user.access_token && active.isAdmin === true;
  }, [store,lifetime,user.id,user.access_token]);
  useEffect(() => {
    lifetime.active = true; let active = true; const controller = new AbortController();
    setLoadError(null);
    getLearningMetadata(bookId, { signal:controller.signal }).then(value => {
      if (active && isCurrent()) setForm(value || { ...empty, goals:[], skills:[], topics:[], prerequisiteBookIds:[] });
    }).catch(error => { if (active && isCurrent()) setLoadError(error); });
    return () => { active = false; lifetime.active = false; controller.abort(); };
  }, [bookId,attempt,lifetime,isCurrent]);
  const change = (field,value) => { setForm(current => ({ ...current,[field]:value })); setErrors({}); setNotice(null); };
  const toggle = (field,code) => change(field,form[field].includes(code) ? form[field].filter(value => value !== code) : [...form[field],code]);
  const save = async event => {
    event.preventDefault(); if (busyRef.current) return;
    const invalid = {};
    if (!form.goals.length) invalid.goals = 'Chọn ít nhất một mục tiêu.';
    if (!form.skills.length) invalid.skills = 'Chọn ít nhất một kỹ năng.';
    if (!Number.isInteger(Number(form.estimatedMinutes)) || Number(form.estimatedMinutes) < 1) invalid.estimatedMinutes = 'Số phút phải là số nguyên dương.';
    const ranks = Object.fromEntries(taxonomy.levels.map(level => [level.code,level.rank]));
    if (ranks[form.levelMin] > ranks[form.levelMax]) invalid.levelMax = 'Trình độ tối đa không được thấp hơn tối thiểu.';
    if (form.stage === 'EXAM_PRACTICE' && !form.goals.includes('IELTS')) invalid.stage = 'Luyện đề yêu cầu mục tiêu IELTS.';
    if (taxonomy.topics.some(topic => form.topics.includes(topic.code) && !form.skills.includes(topic.skill))) invalid.topics = 'Kỹ năng của chủ đề phải được chọn.';
    setErrors(invalid); if (Object.keys(invalid).length) return;
    busyRef.current = true; setBusy(true); setNotice(null);
    try {
      const result = await saveLearningMetadata(bookId,{ ...form,estimatedMinutes:Number(form.estimatedMinutes) });
      if (!isCurrent()) return;
      setForm(result); setNotice({ text:'Đã lưu metadata học tập.' });
    } catch (error) {
      if (!isCurrent()) return;
      setErrors(Object.fromEntries((error.response?.data?.details || []).map(item => [item.field,item.message])));
      setNotice({ error:true,text:error.response?.data?.error || 'Chưa lưu được metadata. Nội dung nhập vẫn được giữ.' });
    } finally { busyRef.current = false; if (isCurrent()) setBusy(false); }
  };
  if (loadError) return <RequestState error={loadError} retry={() => setAttempt(value => value + 1)} />;
  if (!form) return <RequestState loading />;
  const fieldError = field => errors[field] && <p className="ss-error-text">{errors[field]}</p>;
  const select = (field,label,group) => <label className="ss-field">{label}<select value={form[field]} onChange={event => change(field,event.target.value)}>{taxonomy[group].map(item => <option key={item.code} value={item.code}>{item.label}</option>)}</select>{fieldError(field)}</label>;
  const checks = (field,label,choices) => <fieldset><legend>{label}</legend>{choices.map(item => <label className="ss-check-label" key={item.code}><input type="checkbox" checked={form[field].includes(item.code)} onChange={() => toggle(field,item.code)} />{item.label}</label>)}{fieldError(field)}</fieldset>;
  return <form className="ss-profile-form" noValidate onSubmit={save}>
    <fieldset disabled={busy} style={{ border:0,padding:0,margin:0,minWidth:0,display:'grid',gap:20 }}>
      <div className="ss-form-row">{select('levelMin','Trình độ tối thiểu','levels')}{select('levelMax','Trình độ tối đa','levels')}</div>
      {checks('goals','Mục tiêu',taxonomy.goals.map(goal => ({ ...goal,label:goal.label + (goal.isActive ? '' : ' (chưa mở)') })))}
      {checks('skills','Kỹ năng',taxonomy.skills)}{checks('topics','Chủ đề',taxonomy.topics)}
      {select('stage','Giai đoạn','stages')}{select('role','Vai trò tài liệu','roles')}{select('language','Ngôn ngữ','languages')}
      <label className="ss-field">Thời lượng ước tính (phút)<input type="number" min="1" step="1" value={form.estimatedMinutes} onChange={event => change('estimatedMinutes',event.target.value)} />{fieldError('estimatedMinutes')}</label>
      <fieldset><legend>Sách cần học trước</legend><div style={{ maxHeight:220,overflowY:'auto' }}>{books.filter(book => book.id !== bookId).map(book => <label className="ss-check-label" key={book.id}><input type="checkbox" checked={form.prerequisiteBookIds.includes(book.id)} onChange={() => toggle('prerequisiteBookIds',book.id)} />{book.title}</label>)}</div>{fieldError('prerequisiteBookIds')}</fieldset>
      <label className="ss-check-label"><input type="checkbox" checked={form.isRecommendable} onChange={event => change('isRecommendable',event.target.checked)} />Cho phép dùng để đề xuất</label>
      <button type="submit" className="ss-button">Lưu metadata</button>
    </fieldset>
    {busy && <p role="status">Đang lưu metadata…</p>}
    {notice && <p role={notice.error ? 'alert' : 'status'} className="ss-form-feedback">{notice.text}</p>}
  </form>;
}
function AdminEditor({ user }) {
  const store = useStore();
  const [resources,setResources] = useState(null), [error,setError] = useState(null), [bookId,setBookId] = useState(''), [attempt,setAttempt] = useState(0);
  useEffect(() => {
    let active = true; const controller = new AbortController(); setError(null);
    Promise.all([listAdminBooks(),getAdminTaxonomies({signal:controller.signal})]).then(([books,taxonomy]) => {
      const current = store.getState().user;
      if (!active || current.id !== user.id || current.access_token !== user.access_token) return;
      setResources({books,taxonomy}); setBookId(books[0]?.id || '');
    }).catch(error => { if (active) setError(error); });
    return () => { active = false; controller.abort(); };
  }, [attempt,store,user.id,user.access_token]);
  if (error) return <RequestState error={error} retry={() => setAttempt(value => value + 1)} />;
  if (!resources) return <RequestState loading />;
  if (!resources.books.length) return <RequestState title="Chưa có sách để nhập metadata">Thêm sách trong phần quản trị catalog trước.</RequestState>;
  return <><label className="ss-field" style={{marginBottom:20}}>Chọn sách để nhập metadata<select value={bookId} onChange={event => setBookId(event.target.value)}>{resources.books.map(book => <option key={book.id} value={book.id}>{book.title} ({book.id})</option>)}</select></label>
    <MetadataFields key={bookId} user={user} bookId={bookId} {...resources} /></>;
}
export default function AdminLearningMetadata() {
  const user = useSelector(state => state.user), location = useLocation();
  if (!user?.access_token) return <Navigate to="/sign-in" replace state={{from:location.pathname+location.search}} />;
  if (!user.isAdmin) return <p role="alert">Bạn không có quyền quản trị metadata học tập.</p>;
  return <section><h1>Metadata học tập của sách</h1><p>Giá và tồn kho được quản lý riêng trong mục sách.</p><AdminEditor key={`${user.id}:${user.access_token}`} user={user} /></section>;
}
