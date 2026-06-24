import { createSlice } from '@reduxjs/toolkit';

const messagesSlice = createSlice({
   name: 'messages',
   initialState: {
      messagesData: {},
      likedMessages: {}
   },
   reducers: {
      setChatMessages: (state, action) => {
         const existingMessages = state.messagesData;

         // The two properties that we've passed in to this function
         const { chatId, messagesData } = action.payload;

         // Update existing messages
         existingMessages[chatId] = messagesData;
         
         state.messagesData = existingMessages;
      },
      addLikedMessage: (state, action) => {
         const { likedMessageData } = action.payload;
         state.likedMessages[likedMessageData.messageId] = likedMessageData;
      },
      removeLikedMessage: (state, action) => {
         const { messageId } = action.payload;
         delete state.likedMessages[messageId];
      },
      setLikedMessages: (state, action) => {
         const { likedMessages } = action.payload;
         state.likedMessages = { ...likedMessages };
      }
   }
});
// Extracting these values from the actions property
export const {
   setChatMessages, addLikedMessage, removeLikedMessage, setLikedMessages
} = messagesSlice.actions;
export default messagesSlice.reducer;