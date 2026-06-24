// A Screen that checks the Storage and if it's data there see if we can use it to sign in
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import colors from '../constants/colors';
import commonStyles from '../constants/commonStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { authenticate, setDidTryAutoLogin } from '../store/authSlice';
import { getUserData } from '../utils/actions/userActions';

const StartUpScreen = () => {
   const dispatch = useDispatch();  

   // Check to see if we have a token. Don't use async in useEffect directly.
   useEffect(() => {
      const tryLogin = async function () {
         const storedAuthInfo = await AsyncStorage.getItem('userData');

         // When there is no data in the storage
         if (!storedAuthInfo) {
            dispatch(setDidTryAutoLogin());
            return;
         }

         // If we pass the above condition it means there was data in the storage
         // We parse this because in AuthActions we had JSON.stringify which is a String and 
         // we convert it back to an object using parse
         const parsedData = JSON.parse(storedAuthInfo);
         const { token, userId, expiryDate: expiryDateString } = parsedData;
         // When extracting variables like this you can set new names for them 
         const expiryDate = new Date(expiryDateString);
         // If there is a token in the storage but it has expired
         if (expiryDate <= new Date() || !token || !userId) {
            // If any of these are true we will mark it we have tried to autoLogin 
            dispatch(setDidTryAutoLogin());
            return;
         }

         // The token in the storage hasn't expired and we should be ok to use it 
         const userData = await getUserData(userId);
         // dispatch an action so we can modify the state and store the userData in the state
         dispatch(authenticate({ token: token, userData }));
      };

      tryLogin();
   }, [dispatch]);

   return <View style={commonStyles.center}>
      <ActivityIndicator size='large' color={colors.primary} />
   </View>
};

export default StartUpScreen; 