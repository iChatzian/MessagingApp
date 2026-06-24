import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import colors from '../constants/colors';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';

const ReplyTo = props => {
   const { text, user, onCancel } = props;
   const name = `${user.firstName} ${user.lastName}`;

   return <View style={styles.container}>

            <View style={styles.textContainer}>
               <Text numberOfLines={1} style={styles.name}>{name}</Text>
               <Text numberOfLines={1}>{text}</Text>
            </View>

            <TouchableOpacity onPress={onCancel}>
               <SimpleLineIcons name="close" size={24} color={colors.faceText} />
            </TouchableOpacity>

         </View>
};

const styles = StyleSheet.create({
   container: {
      backgroundColor: colors.extraLightGrey,
      padding: 8,
      flexDirection: 'row',
      alignItems: 'center',
      borderLeftColor: colors.faceText,
      borderLeftWidth: 6
   },
   textContainer: {
      flex: 1, // takes full width and leaves whatever is left over for the icon
      marginRight: 5
   },
   name: {
      color: colors.faceText,
      fontFamily: 'medium',
      letterSpacing: 0.3
   }
});

export default ReplyTo;