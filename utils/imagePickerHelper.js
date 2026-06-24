import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { getFirebaseApp } from './firebaseHelper';
import uuid from 'react-native-uuid';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';

export const launchImagePicker = async function () {
   await checkMediaPermissions();
   // If we don't allow permission this will throw an error because the Promise was rejected
   // and we won't get to any of the lines underneath it. So we don't have to return anything
   // it will automatically exit this function.

   const result = await ImagePicker.launchImageLibraryAsync({
      // mediaTypes: ImagePicker.MediaTypeOptions.Images,  (Deprecated) 
      mediaTypes: ['images'],
      allowsEditing: true, // allow the user to crop the image before they press submit
      aspect: [1, 1],
      quality: 1
   });

   /* The result object provides the assets array, which contains the uri of the selected image. 
      Pick the first uri from the assets array. Also, there is only one image selected
      at a time so you don't have to change this.
   */
   if (!result.canceled)
      return result.assets[0].uri;
};

export const openCamera = async () => {
   const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

   if (permissionResult.granted === false) {
      console.log('No permission to access the camera.');
      return;
   }

   const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1
   });

   if (!result.canceled) 
      return result.assets[0].uri;
};

export const uploadImageAsync = async (uri, isChatImage = false) => {
   const app = getFirebaseApp();

   const blob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function () {
         resolve(xhr.response);
      };

      xhr.onerror = function (e) {
         console.log(e);
         reject(new TypeError('Network request failed'));
      };

      xhr.responseType = 'blob';
      xhr.open('GET', uri, true);
      xhr.send();
   });

   const pathFolder = isChatImage ? 'chatImages' : 'profilePics';
   const storageRef = ref(getStorage(app), `${pathFolder}/${uuid.v4()}`);
   // Will give us the location we want to upload this image to

   await uploadBytesResumable(storageRef, blob);

   blob.close();

   // Return the url of the uploaded file
   return await getDownloadURL(storageRef);
};

// It's not gonna be an exported function, no need to export it because we won't call it from 
// outside this file.
// In this function we're checking if the Promise resolved successfully.
const checkMediaPermissions = async () => {
   if (Platform.OS !== 'web') {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) 
         return Promise.reject('We need permission to access your photos');
         // Reject the Promise, its async so returns a Promise 
   }

   return Promise.resolve();
};