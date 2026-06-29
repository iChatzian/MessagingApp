import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
   View,
   Text,
   StyleSheet,
   ImageBackground,
   Button,
   TextInput,
   TouchableOpacity,
   TouchableWithoutFeedback,
   Keyboard,
   FlatList,
   Image,
   ActivityIndicator,
   KeyboardAvoidingView,
   Platform
   } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import Entypo from '@expo/vector-icons/Entypo';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import backgroundImage from '../assets/images/chatTheme-2.jpg';
import colors from '../constants/colors';
import PageContainer from '../components/PageContainer';
import Bubble from '../components/Bubble';
import { createChat, sendImage, sendTextMessage } from '../utils/actions/chatActions';
import ReplyTo from '../components/ReplyTo';
import { launchImagePicker, openCamera, uploadImageAsync } from '../utils/imagePickerHelper';
import AwesomeAlert from 'react-native-awesome-alerts';
import { HeaderButtons, Item } from 'react-navigation-header-buttons';
import CustomHeaderButton from '../components/CustomHeaderButton';

const ChatScreen = props => {
   // State variable which keeps track of the two users of this chat
   const [chatUsers, setChatUsers] = useState([]);
   const [messageText, setMessageText] = useState('');
   const [chatId, setChatId] = useState(props.route?.params?.chatId);
   const [errorBannerText, setErrorBannerText] = useState('');
   const [replyingTo, setReplyingTo] = useState();
   const [tempImageUri, setTempImageUri] = useState('');
   const [isLoading, setIsLoading] = useState(false);

   const flatList = useRef();

   const userData = useSelector(state => state.auth.userData); // Our own data
   const storedUsers = useSelector(state => state.users.storedUsers);
   const storedChats = useSelector(state => state.chats.chatsData);
   // chatMessages contains all the messages only for this chat and it's in an array
   const chatMessages = useSelector(state => {
      // chatId might not always have a value
      if (!chatId) return [];

      const chatMessagesData = state.messages.messagesData[chatId]; // is an object

      if (!chatMessagesData) return [];

      const messageList = [];
      
      // Loop over the chatMessagesData object
      // key is each message under the current chatId and will contain the data
      for (const key in chatMessagesData) {
         const message = chatMessagesData[key]; // message will now contain all the properties

         // We want to remember this key so we can access this message later if we want
         messageList.push({
            key,   // we're adding the key property as well, same as key: key
            ...message  // spread operator, creating a copy of the message above
         });
      }

      return messageList;
   });
   
   // Users array passed from the ChatListScreen, contains our userId and the selectedUser
   const chatData = (chatId && storedChats[chatId]) || props.route?.params?.newChatData || {};
   // console.log(chatData);

   const getChatTitleFromName = () => {
      // Get the id of the other person
      const otherUserId = chatUsers.find(uid => uid !== userData.userId);
      const otherUserData = storedUsers[otherUserId]; // Get it from storedUsers in position we want

      return otherUserData && `${otherUserData.firstName} ${otherUserData.lastName}`;
   };

   useEffect(() => {
      if (!chatData) return;

      props.navigation.setOptions({
         headerTitle: chatData.chatName ?? getChatTitleFromName(),
         headerTintColor: colors.onyx,
         headerStyle: { backgroundColor: colors.alabasterWhite },
         headerRight: () => {
            return <HeaderButtons HeaderButtonComponent={CustomHeaderButton}>
                     {
                        chatId &&
                        <Item
                           title='Chat settings'
                           iconName='settings-outline'
                           color={colors.blue}
                           onPress={() => chatData.isGroupChat ?
                              props.navigation.navigate('ChatSettings', { chatId }) :
                              props.navigation.navigate('Contact', {
                                 uid: chatUsers.find(uid => uid !== userData.userId)
                              })
                           }
                        />
                     }
                  </HeaderButtons>
         }
      });

      setChatUsers(chatData.users);
   }, [chatUsers]);

   const sendMessage = useCallback(async () => {

      try {
         let id = chatId;
         if (!id) {
            // No chat Id. We're on a new chat. Create the chat
            id = await createChat(userData.userId, props.route.params.newChatData);
            setChatId(id);
         }

         await sendTextMessage(id, userData, messageText, replyingTo && replyingTo.key, chatUsers);
         setMessageText('');
         setReplyingTo(null);
      }
      catch (error) {
         console.log(error);
         setErrorBannerText('Message failed to send.');
         setTimeout(() => setErrorBannerText(''), 5000);
      }
   }, [messageText, chatId]);

   const pickImage = useCallback(async () => {
      try {
         const tempUri = await launchImagePicker();
         if (!tempUri) return;

         setTempImageUri(tempUri);
      }
      catch (error) {
         console.log(error);
      }
   }, [tempImageUri]);

   const takePhoto = useCallback(async () => {
      try {
         const tempUri = await openCamera();
         if (!tempUri) return;

         setTempImageUri(tempUri);
      }
      catch (error) {
         console.log(error);
      }
   }, [tempImageUri]);

   const uploadImage = useCallback(async () => {
      setIsLoading(true);

      try {
         let id = chatId;
         if (!id) {
            // No chat id. Create the chat
            id = await createChat(userData.userId, props.route.params.newChatData);
            setChatId(id);
         }

         const uploadUrl = await uploadImageAsync(tempImageUri, true);
         setIsLoading(false);

         // Send Image  
         await sendImage(id, userData, uploadUrl, replyingTo && replyingTo.key, chatUsers);

         setReplyingTo(null);
         setTimeout(() => setTempImageUri(''), 500);
      }
      catch (error) {
         console.log(error);
         setIsLoading(false);
      }
   }, [isLoading, tempImageUri, chatId]);  
   // If any of these variables change it will re-render the function

   return (
      <SafeAreaView
         edges={['right', 'left', 'bottom']}
         style={styles.container}
      >
         <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAvoidingView
               style={{ flex: 1 }}
               behavior={ Platform.OS === 'ios' ? 'padding' : 'height' }
               keyboardVerticalOffset={100}
            >
            
               <ImageBackground
                  source={backgroundImage}
                  style={styles.backgroundImage}
               >
                  <PageContainer style={{ backgroundColor: 'transparent' }}>

                     {
                        !chatId && <Bubble text='This is a new chat. Say hi!!' type='system' />
                     }

                     {
                        errorBannerText !== '' && <Bubble text={errorBannerText} type='error' />
                     }

                     {
                        chatId &&
                        <FlatList
                           ref={ref => flatList.current = ref}
                           onContentSizeChange={() =>
                              flatList.current.scrollToEnd({ animated: false })}
                           onLayout={() => flatList.current.scrollToEnd({ animated: false })}
                           data={chatMessages}
                           renderItem={itemData => {
                              const message = itemData.item;

                              const isOwnMessage = message.sentBy === userData.userId;

                              let messageType;
                              if (message.type && message.type === 'info') {
                                 messageType = 'info';
                              }
                              else if (isOwnMessage) {
                                 messageType = 'myMessage';
                              }
                              else {
                                 messageType = 'theirMessage';
                              }

                              const sender = message.sentBy && storedUsers[message.sentBy];
                              // sentBy contains the userId not the user data, so we need
                              // to retrieve that data from the storedUsers
                              const name = sender && `${sender.firstName} ${sender.lastName}`;

                              return <Bubble
                                          type={messageType}
                                          text={message.text}
                                          messageId={message.key}
                                          chatId={chatId}
                                          userId={userData.userId}
                                          date={message.sentAt}
                                          name={
                                            !chatData.isGroupChat || isOwnMessage ? undefined : name
                                          }
                                          setReply={() => setReplyingTo(message)}
                                          replyingTo={
                                          message.replyTo &&
                                          chatMessages.find(msg => msg.key === message.replyTo)
                                          // searching the messages we have in the state to find 
                                          // one where the key is equal to the message id
                                          // we're replying to
                                          // message object is the current message we're on
                                          // replyTo is the id of the message we're replying to
                                          }
                                          imageUrl={message.imageUrl}
                                       />
                           }}
                        />
                     }

                  </PageContainer>

                  {
                     replyingTo && 
                     <ReplyTo
                        text={replyingTo.text}
                        user={storedUsers[replyingTo.sentBy]}
                        onCancel={() => setReplyingTo(null)}
                        // onCancel updates the replyingTo state variable
                     />
                  }

               </ImageBackground>  

               <View style={styles.inputContainer}>
                  <TouchableOpacity
                     style={styles.mediaButton}
                     onPress={pickImage}
                  >
                     <Entypo name="plus" size={24} color={colors.blue} />
                  </TouchableOpacity>

                  <TextInput
                     style={styles.textbox}
                     value={messageText}
                     onChangeText={text => setMessageText(text)}
                     onSubmitEditing={sendMessage}
                  />

                  {
                     messageText === '' && (
                     <TouchableOpacity
                        style={styles.mediaButton}
                        onPress={takePhoto}
                     >
                        <Entypo name="camera" size={24} color={colors.blue} />
                     </TouchableOpacity>
                  )}

                  {
                     messageText !== '' && (
                     <TouchableOpacity
                        /* Set it as an object. Use spread operator then the object
                        then we add another object. This creates a new object and the
                        three dots (the spread operator) means it's gonna take all the
                        properties from the first object and paste them there and the same
                        with the second object. So we left with is an object which contains
                        the properties from both of these. If anything is found on the 1st 
                        and 2nd it will be overriden when it gets to the 2nd one.  
                        */
                        style={{ ...styles.mediaButton, ...styles.sendButton }}
                        onPress={sendMessage}
                     >
                        <FontAwesome name="send-o" size={20} color={'white'} />
                     </TouchableOpacity>
                  )}
                                    
                  <AwesomeAlert
                     show={tempImageUri !== ''}
                     title='Send image?'
                     closeOnTouchOutside={true}
                     closeOnHardwareBackPress={false}
                     showCancelButton={true}
                     showConfirmButton={true}
                     cancelText='Cancel'
                     confirmText='Send image'
                     confirmButtonColor={colors.blueGray}
                     cancelButtonColor={colors.red}
                     titleStyle={styles.popupTitleStyle}
                     onCancelPressed={() => setTempImageUri('')}
                     onConfirmPressed={uploadImage}
                     onDismiss={() => setTempImageUri('')}
                     customView={(
                        <View>
                           {
                              isLoading &&
                              <ActivityIndicator size='small' color={colors.blueGray} />
                           }

                           {
                              !isLoading && tempImageUri !== '' &&
                              <Image
                                 source={{ uri: tempImageUri }}
                                 style={{ width: 200, height: 200 }}
                              />
                           }
                        </View>
                     )}
                  />

               </View>

            </KeyboardAvoidingView>
         </TouchableWithoutFeedback>
      </SafeAreaView>
   ); 
};

const styles = StyleSheet.create({
   container: {
      flex: 1,
      flexDirection: 'column'
   },
   backgroundImage: {
      flex: 1
   },
   inputContainer: {
      flexDirection: 'row',
      paddingVertical: 8,
      paddingHorizontal: 10,
      height: 53,
   },
   textbox: {
      flex: 1,
      borderWidth: 1,
      borderRadius: 50,
      borderColor: colors.lightGrey,
      marginHorizontal: 15,
      paddingHorizontal: 12,
   },
   mediaButton: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 35
   },
   sendButton: {
      backgroundColor: colors.blue,
      borderRadius: 50,
      padding: 7
   },
   popupTitleStyle: {
      fontFamily: 'medium',
      letterSpacing: 0.3,
      color: colors.charcoal
   }
});

export default ChatScreen;