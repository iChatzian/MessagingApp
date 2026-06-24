import React, { useState } from 'react';
import {
   Image,
   KeyboardAvoidingView,
   Platform,
   ScrollView,
   StyleSheet,
   Text,
   TouchableOpacity,
   View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PageContainer from '../components/PageContainer';
import SignUpForm from '../components/SignUpForm';
import SignInForm from '../components/SignInForm';
import colors from '../constants/colors';

import logo from '../assets/images/ihu.png';

const AuthScreen = props => {
   const [isSignUp, setIsSignUp] = useState(false);

   return <SafeAreaView style={styles.safeAreaStyle}>
      <PageContainer>
         <ScrollView>

            <KeyboardAvoidingView
               style={styles.keyboardAvoidingView}
               behavior={Platform.OS === 'ios' ? 'height' : undefined}
               keyboardVerticalOffset={100}
            >

               <View style={styles.imageContainer}>
                  <Image
                     style={styles.image}
                     source={logo}
                  />
               </View>

               {
                  isSignUp ?
                  <SignUpForm /> :
                  <SignInForm />
               }

               <TouchableOpacity
                  onPress={() => setIsSignUp(prevState => !prevState)}
                  style={styles.linkContainer}
               >
                  <Text style={styles.link}>
                     { `Switch to ${isSignUp ? 'Sign In' : 'Sign Up'}` }
                  </Text>
               </TouchableOpacity>

            </KeyboardAvoidingView>

         </ScrollView>
      </PageContainer>
   </SafeAreaView>
};

const styles = StyleSheet.create({
   safeAreaStyle: {
      flex: 1
   },
   linkContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: 15
   },
   link: {
      color: colors.faceText,
      fontFamily: 'medium',
      letterSpacing: 0.4
   },
   imageContainer: {
      justifyContent: 'center',
      alignItems: 'center'
   },
   image: {
      width: '50%',
      resizeMode: 'contain'
   },
   keyboardAvoidingView: {
      flex: 1,
      justifyContent: 'center'
   }
});

export default AuthScreen;