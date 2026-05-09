import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: (() => {
    const saved = localStorage.getItem('auth')
    return saved ? JSON.parse(saved) : { user: null, token: null, refreshToken: null }
  })(),
  reducers: {
    setCredentials: (state, action) => {
      const { accessToken, refreshToken, userId, email, role } = action.payload
      state.token = accessToken
      state.refreshToken = refreshToken
      state.user = { id: userId, email, role }
      localStorage.setItem('auth', JSON.stringify(state))
    },
    logout: (state) => {
      state.user = null; state.token = null; state.refreshToken = null
      localStorage.removeItem('auth')
    }
  }
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
