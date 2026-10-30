import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { jwtDecode } from 'jwt-decode';
import { fetchSessionProfile } from '../../Services/sessionApi';
import { clearLearningDrafts } from '../../Services/learningDrafts';

const legacyKeys = ['user_name', 'is_admin', 'user_id'];
const removeLegacyKeys = () => legacyKeys.forEach((key) => localStorage.removeItem(key));
const normalizeAdmin = (value) => value === true || value === 1 || value === '1' || value === 'true';

// Khởi tạo state ban đầu
const initialState = {
  name: '',
  email:'',
  access_token: '',
  fullname: '',
  first_name: '',
  last_name: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  loyalty_point: 0,
  isAdmin: false,
  id: '',
  sessionStatus: 'idle',
  sessionError: null,
  sessionRequestId: null,
  sessionToken: null,
}

// Request IDs invalidate in-flight work on logout, reset or account changes.
export const loadSession = createAsyncThunk('user/loadSession', async (token, api) => {
  const isCurrent = () => api.getState().user.sessionRequestId === api.requestId
    && api.getState().user.sessionToken === token;
  removeLegacyKeys();
  try {
    if (!token) throw Object.assign(new Error('Missing token'), { auth: true });
    localStorage.setItem('access_token', token);
    let decoded;
    try { decoded = jwtDecode(token); } catch {
      throw Object.assign(new Error('Invalid token'), { auth: true });
    }
    if (!Number.isFinite(decoded.exp) || decoded.exp * 1000 <= Date.now()) {
      throw Object.assign(new Error('Expired token'), { auth: true });
    }
    const profile = await fetchSessionProfile(token);
    if (!profile?.User_ID || profile.isAdmin === undefined) {
      throw new Error('Invalid profile response');
    }
    if (!isCurrent() || localStorage.getItem('access_token') !== token) {
      return api.rejectWithValue({ stale: true });
    }
    if (decoded.exp * 1000 <= Date.now()) {
      throw Object.assign(new Error('Expired token'), { auth: true });
    }
    clearLearningDrafts(profile.User_ID);
    return { ...profile, id: profile.User_ID, access_token: token };
  } catch (error) {
    if (!isCurrent() || (token && localStorage.getItem('access_token') !== token)) {
      return api.rejectWithValue({ stale: true });
    }
    const auth = error.auth || error.response?.status === 401;
    if (auth) { localStorage.removeItem('access_token'); clearLearningDrafts(); }
    return api.rejectWithValue({
      auth: !!auth,
      message: auth ? 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'
        : 'Chưa tải được phiên đăng nhập. Vui lòng thử lại.',
    });
  }
}, {
  condition: (token, { getState }) => {
    const user = getState().user;
    return !(user.sessionToken === token
      && ['loading', 'authenticated'].includes(user.sessionStatus));
  },
});

export const clearSession = () => (dispatch) => {
  clearLearningDrafts();
  localStorage.removeItem('access_token');
  removeLegacyKeys();
  dispatch(resetUser());
};

// Tạo slice với Redux Toolkit
export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
        updateUser: (state, action) => {
            const p = action.payload || {};
            state.id = p.id ?? p.User_ID ?? state.id;
            state.name = p.Username ?? p.name ?? state.name;
            state.email = p.Email ?? p.email ?? state.email;
            state.access_token = p.access_token ?? state.access_token;
            state.first_name = p.First_name ?? p.first_name ?? state.first_name;
            state.last_name = p.Last_name ?? p.last_name ?? state.last_name;
            state.fullname = p.fullname ?? ((p.First_name || p.Last_name) ? `${p.First_name || ''} ${p.Last_name || ''}`.trim() : state.fullname);
            state.phone = p.phones ?? p.phone ?? state.phone;
            state.address = p.Street ?? p.address ?? state.address;
            state.city = p.City ?? p.city ?? state.city;
            state.country = p.Country ?? p.country ?? state.country;
            state.loyalty_point = p.Loyalty_point ?? p.loyalty_point ?? state.loyalty_point;
            if (p.isAdmin !== undefined) state.isAdmin = normalizeAdmin(p.isAdmin);
        },
        resetUser: () => ({ ...initialState, sessionStatus: 'anonymous' }),
  },
  extraReducers: (builder) => {
    builder.addCase(loadSession.pending, (state, action) => ({
      ...initialState,
      sessionStatus: 'loading',
      sessionRequestId: action.meta.requestId,
      sessionToken: action.meta.arg,
    }));
    builder.addCase(loadSession.fulfilled, (state, action) => {
      if (state.sessionRequestId !== action.meta.requestId) return;
      userSlice.caseReducers.updateUser(state, { payload: action.payload });
      state.sessionStatus = 'authenticated';
      state.sessionRequestId = null;
    });
    builder.addCase(loadSession.rejected, (state, action) => {
      if (state.sessionRequestId !== action.meta.requestId) return;
      const auth = action.payload?.auth || action.payload?.stale;
      return {
        ...initialState,
        sessionStatus: auth ? 'anonymous' : 'error',
        sessionError: auth ? null : action.payload?.message || 'Không tải được phiên đăng nhập.',
        sessionToken: auth ? null : action.meta.arg,
      };
    });
  },
})

// Export các action creators để sử dụng trong component
export const { updateUser, resetUser } = userSlice.actions

// Export reducer để thêm vào store
export default userSlice.reducer
