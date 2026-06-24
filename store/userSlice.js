import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
   name: 'users',
   initialState: {
      storedUsers: {}
   },
   reducers: {
      setStoredUsers: (state, action) => {
         const newUsers = action.payload.newUsers;
         const existingUsers = state.storedUsers;

         // Loop over the newUsers and any that aren't in the existingUsers then add them
         // newUsers is key-value pair, key is the userId and value is all the data.
         // We don't want the key here only the values
         const usersArray = Object.values(newUsers);
         for (let i = 0; i < usersArray.length; i++) {
            const userData = usersArray[i];
            existingUsers[userData.userId] = userData;
         }

         // usersArray.forEach(user => existingUsers[user.userId] = user);

         state.storedUsers = existingUsers;
      }
   }
});

export const setStoredUsers = userSlice.actions.setStoredUsers;
export default userSlice.reducer;