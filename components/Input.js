import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';

import colors from '../constants/colors';

const Input = props => {

   // To set the input fields in the SettingsScreen
   const [value, setValue] = useState(props.initialValue);

   // text is the parameter that is passed into the onChangeText
   // and contains the text that's entered in the TextInput
   const onChangeText = text => {
      setValue(text); // updating the state variable
      props.onInputChanged(props.id, text);
   };

   return <View style={styles.container}>
      <Text style={styles.label}>{ props.label }</Text>

      <View style={styles.inputContainer}>
         {  // As long as the props.icon property exists then render this
            props.icon && <props.iconPack
               name={props.icon}
               size={props.iconSize || 20}
               style={styles.icon}
            />
         }
         <TextInput 
            { ...props }
            style={styles.input}
            onChangeText={onChangeText}
            value={value}
         />
      </View>

      {
         props.errorText &&
         <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{props.errorText[0]}</Text>
         </View>
      }
   </View>
};

const styles = StyleSheet.create({
   container: {
      width: '100%'
   },
   label: {
      marginVertical: 8,
      fontFamily: 'bold',
      letterSpacing: 0.4,
      color: colors.textColor
   },
   inputContainer: {
      width: '100%',
      backgroundColor: '#1877F2',
      paddingHorizontal: 10,
      paddingVertical: 15,
      borderRadius: 2,
      backgroundColor: colors.nearlyWhite,
      flexDirection: 'row', // Using flexbox horizontally
      alignItems: 'center'
   },
   icon: {
      marginRight: 10,
      color: colors.grey
   },
   input: {
      color: colors.textColor,
      flex: 1,
      fontFamily: 'regular',
      letterSpacing: 0.4,
      paddingTop: 0
   },
   errorContainer: {
      marginVertical: 5
   },
   errorText: {
      color: colors.red,
      fontSize: 13,
      fontFamily: 'regular',
      letterSpacing: 0.4
   }
});

export default Input;