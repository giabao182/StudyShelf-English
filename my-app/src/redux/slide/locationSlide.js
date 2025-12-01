import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  address : '',
}

export const locationSlide = createSlice({
  name: 'product',
  initialState,
  reducers: {
    LocationStatus: (state, action) => {
      state.address = action.payload
    },
  },
})

// Action creators are generated for each case reducer function
export const { LocationStatus } = locationSlide.actions

export default locationSlide.reducer