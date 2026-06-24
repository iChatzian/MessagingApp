import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useDispatch } from 'react-redux';

import userImage from '../assets/images/userImage.jpeg';
import colors from '../constants/colors';
import { launchImagePicker, uploadImageAsync } from '../utils/imagePickerHelper';
import { updateSignedInUserData } from '../utils/actions/authActions';
import { updateLoggedInUserData } from '../store/authSlice';
import { updateChatData } from '../utils/actions/chatActions';

const ProfileImage = props => {
   // dispatch is the function we call which allows to update the state objects
   const dispatch = useDispatch();

   const source = props.uri ? { uri: props.uri } : userImage;

   const [image, setImage] = useState(source);
   const [isLoading, setIsLoading] = useState(false);

   const showEditButton = props.showEditButton && props.showEditButton === true;
   // If there is a showEditButton property passed into this component and also the value is true
   const showRemoveButton = props.showRemoveButton && props.showRemoveButton === true;
   // showRemoveButton will be true if showRemoveButton was passed into this Component 
   // and if its value is true

   const userId = props.userId;
   const chatId = props.chatId;

   const pickImage = async () => {
      try {
         const tempUri = await launchImagePicker();

         if (!tempUri) return;

         // Upload the image
         setIsLoading(true);
         const uploadUrl = await uploadImageAsync(tempUri, chatId !== undefined);
         setIsLoading(false);

         if (!uploadUrl) throw new Error('Could not upload image');

         if (chatId) { // handles if it is a chat image
            await updateChatData(chatId, userId, { chatImage: uploadUrl });
         }
         else { // covers the scenorio when we upload a user image
            const newData = { profilePicture: uploadUrl };

            await updateSignedInUserData(userId, newData); 

            // Updating the state variable, so on any other page we want we should be able to access
            // that new data. 
            dispatch(updateLoggedInUserData({ newData })); // Same as newData: newData
         }

         // Set the image
         setImage({ uri: uploadUrl });
      } 
      catch (error) {
         console.log(error);
         setIsLoading(false);
      }
   };

   const Container = props.onPress || showEditButton ? TouchableOpacity : View;
   /* We don't always want the ProfileImage to be pressable. We check if showEditButton is true.
   If it is false we assume it's not a pressable element and we won't use a TouchableOpacity.
   If it is a View the onPress will still be there but the View will not respond to that and won't
   do anything.
   Then we add props.onPress, we're saying if props.onPress is passed in or showEditButton is true
   then use TouchableOpacity which makes this clickable.
   */

   return (
      <Container style={props.style} onPress={props.onPress || pickImage}>

         {
            isLoading ?
            <View height={props.size} width={props.size} style={styles.loadingContainer}>
               <ActivityIndicator size={'small'} color={colors.primary} />
            </View> 
            :
            <Image
               style={{ ...styles.image, ...{ width: props.size, height: props.size } }}
               source={image}
            />
         }

         {
            showEditButton && !isLoading &&
            <View style={styles.editIconContainer}>
               <FontAwesome name='pencil' size={15} color='black' />
            </View>
         }

         {
            showRemoveButton && !isLoading &&
            <View style={styles.removeIconContainer}>
               <FontAwesome name='close' size={15} color={colors.alabasterWhite} />
            </View>
         }
                  
      </Container>
   );
};

const styles = StyleSheet.create({
   image: {
      borderRadius: 50,
      borderColor: colors.grey,
      borderWidth: 1
   },
   editIconContainer: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: colors.lightGrey,
      borderRadius: 20,
      padding: 8
   },
   loadingContainer: {
      justifyContent: 'center',
      alignItems: 'center'
   },
   removeIconContainer: {
      position: 'absolute',
      bottom: -3,
      right: -3,
      backgroundColor: colors.primary,
      borderRadius: 20,
      padding: 3
   }
});

export default ProfileImage;