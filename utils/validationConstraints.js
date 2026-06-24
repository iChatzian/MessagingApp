import { validate } from 'validate.js';

export const validateString = function (id, value) {
   const constraints = { 
      presence: { allowEmpty: false }
   };

   if (value !== '') {
      constraints.format = {
         pattern: '[a-z]+',
         flags: 'i',
         message: 'Value can only contain letters'
      }
   }

   const validationResult = validate({ [id]: value }, { [id]: constraints });

   return validationResult && validationResult[id];
};

export const validateLength = (id, value, minLength, maxLength, allowEmpty) => {
   const constraints = {
      presence: { allowEmpty }
   };
   // If we set allowEmpty to true it won't go into the if block and do further checks
   // because it's allowed to be empty
   if (!allowEmpty || value !== '') {
      constraints.length = {};

      if (minLength != null) constraints.length.minimum = minLength;

      if (maxLength != null) constraints.length.maximum = maxLength; 
   }

   const validationResult = validate({ [id]: value }, { [id]: constraints });

   return validationResult && validationResult[id];
};

export const validateEmail = function (id, value) {
   const constraints = {
      presence: { allowEmpty: false }
   };

   if (value !== '') constraints.email = true;

   const validationResult = validate({ [id]: value }, { [id]: constraints });

   return validationResult && validationResult[id];
};

export const validatePassword = function (id, value) {
   const constraints = {
      presence: { allowEmpty: false }
   };

   if (value !== '') {
      constraints.length = {
         minimum: 6,
         message: 'must be at least 6 characters'
      }
   }

   const validationResult = validate({ [id]: value }, { [id]: constraints });

   return validationResult && validationResult[id];
};