import { getFirebaseApp } from '../firebaseHelper';
import { child, get, getDatabase, push, ref, remove, set, update } from 'firebase/database';
import { addUserChat, deleteUserChat, getUserChats } from './userActions';

export const createChat = async (loggedInUserId, chatData) => {

   const newChatData = {
      ...chatData,
      createdBy: loggedInUserId,
      updatedBy: loggedInUserId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
   };

   const app = getFirebaseApp();
   const dbRef = ref(getDatabase(app));
   const newChat = await push(child(dbRef, 'chats'), newChatData);

   const chatUsers = newChatData.users;
   for (let i = 0; i < chatUsers.length; i++) {
      const userId = chatUsers[i];
      await push(child(dbRef, `userChats/${userId}`), newChat.key);
   }

   return newChat.key;
};

export const sendTextMessage = async (chatId, senderId, messageText, replyTo) => {
   await sendMessage(chatId, senderId, messageText, null, replyTo, null);
};

export const sendInfoMessage = async (chatId, senderId, messageText) => {
   await sendMessage(chatId, senderId, messageText, null, null, 'info');
};

export const sendImage = async (chatId, senderId, imageUrl, replyTo) => {
   await sendMessage(chatId, senderId, 'Image', imageUrl, replyTo, null);
};

export const updateChatData = async (chatId, userId, chatData) => {
   const app = getFirebaseApp();
   const dbRef = ref(getDatabase(app));
   const chatRef = child(dbRef, `chats/${chatId}`);

   await update(chatRef, {
      ...chatData,
      updatedAt: new Date().toISOString(),
      updatedBy: userId
   });
};

const sendMessage = async (chatId, senderId, messageText, imageUrl, replyTo, type) => {
   const app = getFirebaseApp();
   const dbRef = ref(getDatabase(app));
   const messagesRef = child(dbRef, `messages/${chatId}`);

   const messageData = {
      sentBy: senderId,
      sentAt: new Date().toISOString(),
      text: messageText
   };

   if (replyTo) {
      messageData.replyTo = replyTo;
   }

   if (imageUrl) {
      messageData.imageUrl = imageUrl;
   }

   if (type) {
      messageData.type = type;
   }

   await push(messagesRef, messageData);

   const chatRef = child(dbRef, `chats/${chatId}`);
   await update(chatRef, {
      updatedBy: senderId,
      updatedAt: new Date().toISOString(),
      latestMessageText: messageText
   });
};

export const likeMessage = async (messageId, chatId, userId) => {
   try {
      const app = getFirebaseApp();
      const dbRef = ref(getDatabase(app));
      const childRef = child(dbRef, `userLikedMessages/${userId}/${chatId}/${messageId}`);

      const snapshot = await get(childRef);

      if (snapshot.exists()) {
         // Liked item exists - Un-like
         await remove(childRef);
      }
      else {
         // Liked item does not exist - Like
         const likedMessageData = {
            messageId,
            chatId,
            likedAt: new Date().toISOString()
         };

         await set(childRef, likedMessageData);
      }
   }
   catch (error) {
      console.log(error);
   }
};

export const removeUserFromChat = async (userLoggedInData, userToRemoveData, chatData) => {
   const userToRemoveId = userToRemoveData.userId;
   const newUsers = chatData.users.filter(uid => uid !== userToRemoveId);
   // filters the users array of this chat based on anyone who doesn't have the userToRemoveId
   // Whoever has the userToRemoveId (one user) will be removed

   await updateChatData(chatData.key, userLoggedInData.userId, { users: newUsers });

   const userChats = await getUserChats(userToRemoveId);

   for (const key in userChats) {
      const currentChatId = userChats[key];

      if (currentChatId === chatData.key) {
         await deleteUserChat(userToRemoveId, key);
         break;
      }
   }

   const messageText = userLoggedInData.userId === userToRemoveData.userId ?
      `${userLoggedInData.firstName} left the chat` :
      `${userLoggedInData.firstName} removed ${userToRemoveData.firstName} from the chat`;

   await sendInfoMessage(chatData.key, userLoggedInData.userId, messageText);
};

export const addUsersToChat = async (userLoggedInData, usersToAddData, chatData) => {
   const existingUsers = Object.values(chatData.users); 
   // The user Id's of everyone who is already part of the chat
   const newUsers = [];

   usersToAddData.forEach(userToAdd => {
      const userToAddId = userToAdd.userId;

      if (existingUsers.includes(userToAddId)) return;

      newUsers.push(userToAddId);

      addUserChat(userToAddId, chatData.key);
   });

   if (newUsers.length === 0) return;

   await updateChatData(
      chatData.key, userLoggedInData.userId, { users: existingUsers.concat(newUsers) }
   );
};