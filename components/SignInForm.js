import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import AntDesign from '@expo/vector-icons/AntDesign';
import Fontisto from '@expo/vector-icons/Fontisto';

import Input from '../components/Input';
import SubmitButton from '../components/SubmitButton';
import { validateInput } from '../utils/actions/formActions';
import { reducer } from '../utils/reducers/formReducer';
import { signIn } from '../utils/actions/authActions';
import colors from '../constants/colors';

const isTestMode = true;

const initialState = {
   inputValues: {
      email: isTestMode ? 'giannis@example.com' : '',
      password: isTestMode ? 'password' : ''
   },
   inputValidities: {
      email: isTestMode,
      password: isTestMode
   },
   formIsValid: isTestMode
};

const SignInForm = props => {
   const dispatch = useDispatch();

   const [error, setError] = useState();
   const [isLoading, setIsLoading] = useState(false);
   const [formState, dispatchFormState] = useReducer(reducer, initialState);

   const inputChangedHandler = useCallback((inputId, inputValue) => {
      const result = validateInput(inputId, inputValue);
      dispatchFormState({ inputId, validationResult: result, inputValue });
   }, [dispatchFormState]);

   // Handles the error
   useEffect(() => {
      if (error) 
         Alert.alert('An error occured', error, [{ text: 'Okay' }]);
   }, [error]);

   const authHandler = useCallback(async () => {
      try {
         setIsLoading(true);

         const action = signIn(
            formState.inputValues.email,
            formState.inputValues.password
         );
         setError(null);
         await dispatch(action);
      }
      catch (error) {
         setError(error.message);
         setIsLoading(false);
      }
   }, [dispatch, formState]);

   // Return some JSX code

   /* In a return statement you can only return a single parent you can't return multiple 
      items it needs to only return one item so one View. In that View you can have 
      multiple of course. The thing that returns from the component must be a single element.
      We could wrap all of this in a View. We will use a trick instead of using a View, is 
      React fragments which are empty tags. We put empty tags at the front and bottom of all the
      elements. This will allow us to return multiple elements. 
      React fragments it's a way to return multiple elements from a function componenet. 
      When we do this it means it won't add any extra elements to the page, it will just take
      all these and essentially paste them in just like we had it. If we added a View instead of
      an empty fragments it will have to add this View into the page and we don't want that.
      An empty fragment like this is a way to return multiple elements from a function without
      adding any extra elements to the page. You can't pass in properties to the fragments, it
      needs to be empty. 
   */
   return (
         <>
            {/* By setting this label here it passes in the Input component and it's available 
            in the props property */}
            <Input
               id='email'
               label='Email'
               icon='email'
               iconPack={Fontisto}
               autoCapitalize='none'
               keyboardType='email-address'
               onInputChanged={inputChangedHandler}
               initialValue={formState.inputValues.email}
               errorText={formState.inputValidities['email']}
            />

            <Input
               id='password'
               label='Password'
               icon='lock'
               iconPack={AntDesign}
               autoCapitalize='none'
               secureTextEntry
               onInputChanged={inputChangedHandler}
               initialValue={formState.inputValues.password}
               errorText={formState.inputValidities['password']}
            />

            {
               isLoading ? 
               <ActivityIndicator
                  size={'small'}
                  color={colors.primary}
                  style={{ marginTop: 10 }}
               /> :
               <SubmitButton
                  title='Sign In'
                  onPress={authHandler}
                  style={{ marginTop: 20 }} 
                  disabled={!formState.formIsValid}
               /> 
            }
         </>
   );
};

export default SignInForm;