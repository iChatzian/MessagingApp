import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
   name: 'auth',
   initialState: {
      token: null,
      userData: null, // state has this userData property which contains all the data for the user
      didTryAutoLogin: false
   },
   reducers: {
      authenticate: (state, action) => {
         const { payload } = action;
         state.token = payload.token;
         state.userData = payload.userData;
         state.didTryAutoLogin = true;
      },
      setDidTryAutoLogin: (state, action) => {
         state.didTryAutoLogin = true;
      },
      logout: (state, action) => {
         state.token = null;
         state.userData = null;
         state.didTryAutoLogin = false;
      },
      updateLoggedInUserData: (state, action) => {
         state.userData = { ...state.userData, ...action.payload.newData }
         // Taking all the properties out of the existing userData and stuck it there and then
         // we do the same with the newData. newData is the property name we pass when we call
         // this function to dispatch the action.
         // Anything in the second that exists in the first will be overidden.
      }
   }
});

export const authenticate = authSlice.actions.authenticate;
export const setDidTryAutoLogin = authSlice.actions.setDidTryAutoLogin;
export const logout = authSlice.actions.logout;
export const updateLoggedInUserData = authSlice.actions.updateLoggedInUserData;
export default authSlice.reducer;