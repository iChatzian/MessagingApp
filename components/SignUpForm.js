import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Fontisto from '@expo/vector-icons/Fontisto';
import { useDispatch, useSelector } from 'react-redux';

import Input from '../components/Input';
import SubmitButton from '../components/SubmitButton';
import { validateInput } from '../utils/actions/formActions';
import { reducer } from '../utils/reducers/formReducer';
import { signUp } from '../utils/actions/authActions';
import colors from '../constants/colors';

const initialState = {
   inputValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: ''
   },
   inputValidities: {
      firstName: false,
      lastName: false,
      email: false,
      password: false
   },
   formIsValid: false
};

const SignUpForm = props => {

   /* We update the state by dispatching actions. We can do so using dispatch function.
      useDispatch gives us a function we can call at any point to update the state.
   */
   const dispatch = useDispatch(); 
   
   const [error, setError] = useState();
   const [isLoading, setIsLoading] = useState(false);
   // Think of useReducer as the same as useState but you do this when you want to store
   // complex objects or use some complex logic to update the state values
   const [formState, dispatchFormState] = useReducer(reducer, initialState); 
   // Second parameter is the initial state

   const inputChangedHandler = useCallback((inputId, inputValue) => {
      const result = validateInput(inputId, inputValue);

      // dispatchFormState function calls the reducer function and updates the form state
      dispatchFormState({ inputId, validationResult: result, inputValue });
      // dispatchFormState passes the inputId and validationResult to the reducer function above
      // we can then extract both values in the reducer 
   }, [dispatchFormState]); 
   // Won't recreate this function on every render, only if dispatchFormState changes

   useEffect(() => {
      if (error)
         Alert.alert('An error occured', error, [{ text: 'Okay' }]);
   }, [error]); // Run only anytime an error changes

   const authHandler = useCallback(async function () {
      try {
         setIsLoading(true);

         // dispatch function parameter needs to be an action.
         const action = signUp(
               formState.inputValues.firstName,
               formState.inputValues.lastName,
               formState.inputValues.email,
               formState.inputValues.password
         );
         setError(null); 
         await dispatch(action);
         // If it doesn't throw an error and we get to here we 
         // know everything is fine so set it to null
      }
      catch (error) {
         // error will be the error we throw from the signUp function call (message)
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
               id='firstName'
               label='First name'
               icon='user'
               iconPack={AntDesign}
               onInputChanged={inputChangedHandler}
               autoCapitalize='none'
               errorText={formState.inputValidities['firstName']}
            />

            <Input
               id='lastName'
               label='Last name'
               icon='user'
               iconPack={AntDesign}
               onInputChanged={inputChangedHandler}
               autoCapitalize='none'
               errorText={formState.inputValidities['lastName']}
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
            />

            <Input
               id='password'
               label='Password'
               icon='lock'
               autoCapitalize='none'
               secureTextEntry
               iconPack={AntDesign}
               onInputChanged={inputChangedHandler}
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
                  title='Sign Up'
                  onPress={authHandler}
                  style={{ marginTop: 20 }} 
                  disabled={!formState.formIsValid}
               />
            }
         </>
   );
};

export default SignUpForm;

/* Explanation dispatch 
   We have our store which is like the state of the application.
   store has the authSlice and it will have more slices eventually underneath this.
   Slice is just a bunch of reducer logic in the same file.

   In the authSlice file is the reducer logic. It has the initial state so the state before 
   we do anything and also functions which can update the state

   In the signUpForm instead of just calling the signUp function directly we are dispatching it 
   as an action.
   We're using the dispatch because the only way of updating the state is by dispatching actions 
   and to dispatch actions you have to use the function dispatch that useDispatch() gives us.

   We're dispatching the signUp function because we made a change to it so that now returns 
   a dispatchable action. 
   When we call the action using the dispatch function the dispatch action will automatically
   be passed in to the function so that we can use it to update the state.
   
   So we call the authenticate function which we get from the authSlice and we pass in the token 
   and userData which we then access from action and payload (inside the authenticate function).
   So we extract the payload property from the action and it got token and userData.
*/