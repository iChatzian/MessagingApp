import React, { useCallback, useMemo, useReducer, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Fontisto from '@expo/vector-icons/Fontisto';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';

import PageTitle from '../components/PageTitle';
import PageContainer from '../components/PageContainer';
import Input from '../components/Input';
import { reducer } from '../utils/reducers/formReducer';
import { validateInput } from '../utils/actions/formActions';
import colors from '../constants/colors';
import SubmitButton from  '../components/SubmitButton';
import { updateSignedInUserData, userLogout } from '../utils/actions/authActions';
import { updateLoggedInUserData } from '../store/authSlice';
import ProfileImage from '../components/ProfileImage';
import DataItem from '../components/DataItem';

const SettingsScreen = props => {

   // useDispatch gives a function that allow us to dispatch actions to update the state
   const dispatch = useDispatch();

   const [isLoading, setIsLoading] = useState(false);
   const [showSuccessMessage, setShowSuccessMessage] = useState(false);

   // We want to access the state in the store and retrieve the userData
   // This is how we access the state, with useSelector
   // Function which takes a state property and returns some value from that object 
   const userData = useSelector(state => state.auth.userData); 
   // We use auth because in the store.js file we declared the auth property which points to
   // the authSlice.js which has a userData property
   const likedMessages = useSelector(state => state.messages.likedMessages ?? {});

   const sortedLikedMessages = useMemo(() => {
      let result = [];

      const chats = Object.values(likedMessages);
      chats.forEach(chat => {
         const chatMessages = Object.values(chat);
         result = result.concat(chatMessages);
      });

      return result;
   }, [likedMessages]);

   const firstName = userData.firstName || '';
   const lastName = userData.lastName || '';
   const email = userData.email || '';
   const about = userData.about || '';

   // We moved the initialState object from outside the SettingsScreen in there because we wanna use
   // the userData and we want it to be defined to be able to use it. Outside it's not.
   const initialState = {
      inputValues: {
         firstName,   // same as firstName: firstName
         lastName,
         email,
         about
      },
      inputValidities: {
         firstName: undefined,
         lastName: undefined,
         email: undefined,
         about: undefined
      },
      formIsValid: false
   };

   const [formState, dispatchFormState] = useReducer(reducer, initialState);

   const inputChangedHandler = useCallback((inputId, inputValue) => {
      const result = validateInput(inputId, inputValue);
      dispatchFormState({ inputId, validationResult: result, inputValue });
   }, [dispatchFormState]);

   // We pass the saveHandler to the submit button
   // To save the submit button from needless rerenders we use a callback function
   const saveHandler = useCallback(async () => {
      const updatedValues = formState.inputValues;

      try {
         setIsLoading(true);
         await updateSignedInUserData(userData.userId, updatedValues);
         // Dispatch an action to update the state with the updated values
         // We pass in the payload 
         dispatch(updateLoggedInUserData({ newData: updatedValues }));
         // We pass in the payload as an object. That payload will be passed in the authSlice where
         // we've defined the function as an action. We then read it with action.payload.newData

         setShowSuccessMessage(true);

         setTimeout(() => setShowSuccessMessage(false), 3000);
      }
      catch (error) {
         console.log(error);
      }
      finally {
         setIsLoading(false);
      }
   }, [formState, dispatch]);

   const hasChanges = function () {
      const currentValues = formState.inputValues;

      return currentValues.firstName != firstName ||
            currentValues.lastName != lastName ||
            currentValues.email != email ||
            currentValues.about != about;
   };

   return <PageContainer>
            <PageTitle text='Settings' />

            <ScrollView contentContainerStyle={styles.formContainer}>

               <ProfileImage
                  size={80}
                  userId={userData.userId}
                  uri={userData.profilePicture}
                  showEditButton={true}
               />

               <Input
                  id='firstName'
                  label='First name'
                  icon='user'
                  iconPack={AntDesign}
                  onInputChanged={inputChangedHandler}
                  autoCapitalize='none'
                  errorText={formState.inputValidities['firstName']}
                  initialValue={userData.firstName}
               />

               <Input
                  id='lastName'
                  label='Last name'
                  icon='user'
                  iconPack={AntDesign}
                  onInputChanged={inputChangedHandler}
                  autoCapitalize='none'
                  errorText={formState.inputValidities['lastName']}
                  initialValue={userData.lastName}
               />

               <Input
                  id='email'
                  label='Email'
                  icon='email'
                  iconPack={Fontisto}
                  onInputChanged={inputChangedHandler}
                  keyboardType='email-address'
                  autoCapitalize='none'
                  errorText={formState.inputValidities['email']}
                  initialValue={userData.email}
               />

               <Input
                  id='about'
                  label='About'
                  icon='notebook-edit-outline'
                  iconPack={MaterialCommunityIcons}
                  onInputChanged={inputChangedHandler}
                  autoCapitalize='none'
                  errorText={formState.inputValidities['about']}
                  initialValue={userData.about}
               />

               <View style={{ marginTop: 20 }}>
                  {
                     showSuccessMessage && <Text style={{ color: colors.red }}>Saved!</Text>
                  }

                  {
                     isLoading ?
                     <ActivityIndicator
                        size={'small'}
                        color={colors.primary}
                        style={{ marginTop: 10 }}
                     /> :
                     hasChanges() && <SubmitButton
                        title='Save'
                        onPress={saveHandler}
                        style={{ marginTop: 20 }}
                        disabled={!formState.formIsValid}
                     />
                  }
               </View>

               <DataItem
                  type='link'
                  title='Liked messages'
                  hideImage={true}
                  onPress={() => props.navigation.navigate('DataList', {
                     title: 'Liked messages',
                     data: sortedLikedMessages,
                     type: 'messages'
                  })}
               />

               <SubmitButton
                  title='Logout'
                  onPress={() => dispatch(userLogout(userData))}
                  style={{ marginTop: 20 }}
                  color={colors.red}
               />

            </ScrollView>
         </PageContainer>
};

/* Another way to use PageTitle component. If we don't set a text property in there to pass into the
   PageTitle. If we do it that way instead we get rid of the text property in there and then in
   PageTitle we change from {props.text} to {props.children} which is a built in property 
   that comes with these. And then in there instead of doing <PageTitle /> with the text property
   we say <PageTitle>Settings</PageTitle>. It does exactly the same thing.
*/

const styles = StyleSheet.create({
   container: {
      flex: 1, 
   },
   formContainer: {
      alignItems: 'center'
   }
});

export default SettingsScreen;