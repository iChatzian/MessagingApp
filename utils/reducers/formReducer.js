export const reducer = (state, action) => {
   // Reducers are functions that take two arguments, one being the current state and the
   // second one being the action to return a new state.
   // const validationResult = action.validationResult;
   // They have the same name so we can wrap it in curly brackets and get rid of the second part
   const { validationResult, inputId, inputValue } = action;
   // Remember if the validationResult is undefined it meant that field validated successfully

   const updatedValues = {
      ...state.inputValues,
      [inputId]: inputValue
   };

   const updatedValidities = {
      ...state.inputValidities,
      [inputId]: validationResult 
      // When we want to use a variable as the key we put it around [], [inputId]
      // Take all of these from the current state and update the one we are currently at,
      // whatever that inputId is it will update that one
   };

   let updatedFormIsValid = true;

   for (const key in updatedValidities) {
      if (updatedValidities[key] !== undefined) {
         updatedFormIsValid = false;
         break;
      }
   };

   return {
      inputValues: updatedValues,
      inputValidities: updatedValidities,
      formIsValid: updatedFormIsValid
   };
};