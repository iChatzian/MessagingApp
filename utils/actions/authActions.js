import { getFirebaseApp } from '../firebaseHelper';
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { child, getDatabase, ref, set, update } from 'firebase/database';
import { authenticate, logout } from '../../store/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserData } from './userActions';

let timer;

// When signUp is called returns an action
// Calling it doesn't execute the return statement yet
export const signUp = function (firstName, lastName, email, password) {
   return async dispatch => { // takes a dispatch object
      const app = getFirebaseApp();
      const auth = getAuth(app);

      try {
         const result = await createUserWithEmailAndPassword(auth, email, password);
         const { uid, stsTokenManager } = result.user; 
         // Destructuring uid property from the result.user object
         const { accessToken, expirationTime } = stsTokenManager; 
         // Extracting the accessToken property that exists on the stsTokenManager
         const expiryDate = new Date(expirationTime); 
         // expirationTime is not a Date object it's a time string so convert it to a Date
         const timeNow = new Date();
         const millisecondsUntilExpiry = expiryDate - timeNow;

         // Create the user
         const userData = await createUser(firstName, lastName, email, uid); 
         
         dispatch(authenticate({ token: accessToken, userData }));
         saveDataToStorage(accessToken, uid, expiryDate);

         timer = setTimeout(() => {
            dispatch(userLogout());
         }, millisecondsUntilExpiry);
      }
      catch (error) {
         const errorCode = error.code;
         let message = 'Something went wrong.';

         if (errorCode === 'auth/email-already-in-use') 
            message = 'This email is already in use';

         throw new Error(message);
      }
   };
};

export const signIn = function (email, password) {
   return async dispatch => {
      const app = getFirebaseApp();
      const auth = getAuth(app);

      try {
         const result = await signInWithEmailAndPassword(auth, email, password);
         const { uid, stsTokenManager } = result.user;
         const { accessToken, expirationTime } = stsTokenManager;

         const expiryDate = new Date(expirationTime);
         const timeNow = new Date();
         const millisecondsUntilExpiry = expiryDate - timeNow; // milliseconds unti token expires

         const userData = await getUserData(uid);
         // dispatch this action and send the userData to the state.
         // in authSlice there is an authenticate reducer and in there we set the userData
         dispatch(authenticate({ token: accessToken, userData }));
         saveDataToStorage(accessToken, uid, expiryDate);

         timer = setTimeout(() => {
            dispatch(userLogout());
         }, millisecondsUntilExpiry);
      }
      catch (error) {
         const errorCode = error.code;
         console.log(error.code);

         let message = 'Something went wrong.';

         if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/user-not-found')
            message = 'The username or password was incorrect';

         throw new Error(message);
      }
   };
};

export const userLogout = function () {
   return async dispatch => {
      AsyncStorage.clear();
      clearTimeout(timer);
      dispatch(logout());
   };
};

export const updateSignedInUserData = async (userId, newData) => {
   if (newData.firstName && newData.lastName) { 
      // Will only do that part if we have firstName and lastName
      const firstLast = `${newData.firstName} ${newData.lastName}`.toLowerCase();
      newData.firstLast = firstLast;
   }
   
   const dbRef = ref(getDatabase());
   const childRef = child(dbRef, `users/${userId}`);
   await update(childRef, newData);
};

const createUser = async (firstName, lastName, email, userId) => {
   const firstLast = `${firstName} ${lastName}`.toLowerCase();
   const userData = {
      firstName,
      lastName,
      firstLast,
      email,
      userId,
      signUpDate: new Date().toISOString()
   };

   const dbRef = ref(getDatabase()); 
   const childRef = child(dbRef, `users/${userId}`);
   // Root of our database (dbRef) and we're saying access the child location
   // which is users / then whatever the userId is. 
   await set(childRef, userData);

   return userData;
};

const saveDataToStorage = (token, userId, expiryDate) => {
   AsyncStorage.setItem('userData', JSON.stringify({
      // JSON.stringify takes an object and then makes it into a string because we can't store the
      // object directly we have to store a string value
      token,
      userId,
      expiryDate: expiryDate.toISOString()
   }));
};