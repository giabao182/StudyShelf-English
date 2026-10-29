import { configureStore } from '@reduxjs/toolkit';
import reducer, { loadSession, clearSession, updateUser } from './userSlide';
import { fetchSessionProfile } from '../../Services/sessionApi';

jest.mock('../../Services/sessionApi', () => ({ fetchSessionProfile: jest.fn() }));
const token = (id = 'USR006', exp = Math.floor(Date.now() / 1000) + 3600) =>
  `e30.${btoa(JSON.stringify({ id, exp }))}.signature`;
const makeStore = () => configureStore({ reducer: { user: reducer } });
const profile = { User_ID: 'USR006', Username: 'hanh_h', isAdmin: false };
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

beforeEach(() => { localStorage.clear(); jest.resetAllMocks(); });

test('profile is authoritative for identity/admin; partial edits preserve admin', async () => {
  const store = makeStore();
  fetchSessionProfile.mockResolvedValue({ ...profile, isAdmin: '1' });
  await store.dispatch(loadSession(token('WRONG')));
  expect(store.getState().user).toMatchObject({ id: 'USR006', isAdmin: true, sessionStatus: 'authenticated' });
  store.dispatch(updateUser({ email: 'updated@example.test' }));
  expect(store.getState().user.isAdmin).toBe(true);
  store.dispatch(updateUser({ isAdmin: 'false' }));
  expect(store.getState().user.isAdmin).toBe(false);
});

test('bootstrap deduplicates simultaneous requests for the same token', async () => {
  const store = makeStore();
  const request = deferred();
  fetchSessionProfile.mockReturnValue(request.promise);
  const pending = store.dispatch(loadSession(token()));
  await store.dispatch(loadSession(token()));
  expect(fetchSessionProfile).toHaveBeenCalledTimes(1);
  request.resolve(profile);
  await pending;
});

test.each(['resolve', 'reject'])('logout ignores an old request that later %ss', async (outcome) => {
  const store = makeStore();
  const request = deferred();
  fetchSessionProfile.mockReturnValue(request.promise);
  ['user_name', 'is_admin', 'user_id'].forEach((key) => localStorage.setItem(key, 'old'));
  const pending = store.dispatch(loadSession(token()));
  store.dispatch(clearSession());
  if (outcome === 'resolve') request.resolve(profile);
  else request.reject({ response: { status: 401 } });
  await pending;
  expect(store.getState().user).toMatchObject({ id: '', isAdmin: false, sessionStatus: 'anonymous' });
  expect(localStorage.length).toBe(0);
});

test.each(['resolve', 'reject'])('account switch ignores old %s without clearing the new token', async (outcome) => {
  const store = makeStore();
  const old = deferred();
  fetchSessionProfile.mockReturnValueOnce(old.promise).mockResolvedValueOnce({ ...profile, User_ID: 'USR002', isAdmin: true });
  const pending = store.dispatch(loadSession(token()));
  const next = token('USR002');
  await store.dispatch(loadSession(next));
  if (outcome === 'resolve') old.resolve(profile);
  else old.reject({ response: { status: 401 } });
  await pending;
  expect(store.getState().user).toMatchObject({ id: 'USR002', isAdmin: true });
  expect(localStorage.getItem('access_token')).toBe(next);
});

test.each(['broken', token('USR006', 1), token('USR006', 'invalid')])('invalid/expired JWT clears session without a profile call', async (invalid) => {
  const store = makeStore();
  localStorage.setItem('access_token', invalid);
  await store.dispatch(loadSession(invalid));
  expect(fetchSessionProfile).not.toHaveBeenCalled();
  expect(localStorage.getItem('access_token')).toBeNull();
  expect(store.getState().user.sessionStatus).toBe('anonymous');
});

test('401 clears token and legacy keys', async () => {
  const store = makeStore();
  fetchSessionProfile.mockRejectedValue({ response: { status: 401 } });
  localStorage.setItem('is_admin', 'true');
  await store.dispatch(loadSession(token()));
  expect(localStorage.length).toBe(0);
  expect(store.getState().user.isAdmin).toBe(false);
});

test.each([new Error('Network Error'), { response: { status: 500 } }])('transient failure preserves token, removes identity/privileges and allows retry', async (error) => {
  const store = makeStore();
  fetchSessionProfile.mockRejectedValueOnce(error).mockResolvedValueOnce(profile);
  const accessToken = token();
  await store.dispatch(loadSession(accessToken));
  expect(store.getState().user).toMatchObject({ id: '', isAdmin: false, sessionStatus: 'error' });
  expect(localStorage.getItem('access_token')).toBe(accessToken);
  await store.dispatch(loadSession(accessToken));
  expect(store.getState().user.sessionStatus).toBe('authenticated');
});

test('malformed profile never authenticates', async () => {
  fetchSessionProfile.mockResolvedValue({ isAdmin: true });
  const store = makeStore();
  await store.dispatch(loadSession(token()));
  expect(store.getState().user).toMatchObject({ id: '', isAdmin: false, sessionStatus: 'error' });
});
