import { createSlice } from '@reduxjs/toolkit'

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
  isAdmin: '',
  id: '',
}

// Tạo slice với Redux Toolkit
export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
        updateUser: (state, action) => { // action la tham so truyen vao
            state.name = action.payload.Username;
            state.email = action.payload.Email;
            state.access_token = action.payload.access_token;
            state.fullname = `${action.payload.First_name} ${action.payload.Last_name}`;
            state.phone = action.payload.phones;
            state.address = action.payload.Street;
            state.city = action.payload.City;
            state.country = action.payload.Country;
            state.loyalty_point = action.payload.Loyalty_point;
            state.first_name = action.payload.First_name;
            state.last_name = action.payload.Last_name;
            state.isAdmin = action.payload.isAdmin;
            state.id = action.payload.id;
        },
        resetUser: (state) => {
            state.fullname = '';
            state.name = '';
            state.email = '';
            state.access_token = '';
            state.phone = '';
            state.address = '';
            state.city = '';
            state.country = '';
            state.loyalty_point = 0
            state.first_name = '';
            state.last_name = '';
            state.isAdmin = false;
            state.id = '';
        }
  },
})

// Export các action creators để sử dụng trong component
export const { updateUser, resetUser } = userSlice.actions

// Export reducer để thêm vào store
export default userSlice.reducer