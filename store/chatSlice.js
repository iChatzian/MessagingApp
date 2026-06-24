import { createSlice } from '@reduxjs/toolkit';

const chatSlice = createSlice({
   name: 'chats',
   initialState: {
      chatsData: {}
   },
   reducers: {
      setChatsData: (state, action) => {
         state.chatsData = { ...action.payload.chatsData }; 
         // creates a new object and extracts all the properties and values from this.
         // We're copying this whole object 
      }
   }
});

export const setChatsData = chatSlice.actions.setChatsData;
export default chatSlice.reducer;