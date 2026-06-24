import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import MainNavigator from './MainNavigator';
import AuthScreen from '../screens/AuthScreen';
import { useSelector } from 'react-redux';
import StartUpScreen from '../screens/StartUpScreen';

const AppNavigator = function (props) {
   // useSelector is how you access the state. 
   // It takes a function and it passes in the current state.
   const isAuth = useSelector(state => state.auth.token !== null && state.auth.token !== '');
   const didTryAutoLogin = useSelector(state => state.auth.didTryAutoLogin);

   return (
      <NavigationContainer navigationInChildEnabled>
         { isAuth && <MainNavigator /> }
         { !isAuth && didTryAutoLogin && <AuthScreen /> }
         { !isAuth && !didTryAutoLogin && <StartUpScreen /> }
      </NavigationContainer>
   );
};

export default AppNavigator;