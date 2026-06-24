import React, { useEffect } from 'react';
import { Button, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HeaderButtons, Item } from 'react-navigation-header-buttons';
import { useSelector } from 'react-redux';

import CustomHeaderButton from '../components/CustomHeaderButton';
import colors from '../constants/colors';
import DataItem from '../components/DataItem';
import PageContainer from '../components/PageContainer';
import PageTitle from '../components/PageTitle';

const ChatListScreen = props => {
   const selectedUser = props.route?.params?.selectedUserId;
   // How we retrieved that value from the navigation when we navigated
   // Contains the selectedUserId that has passed through to this screen
   const selectedUserList = props.route?.params?.selectedUsers;
   const chatName = props.route?.params?.chatName;

   // Will give us the user's logged in data
   const userData = useSelector(state => state.auth.userData);
   const storedUsers = useSelector(state => state.users.storedUsers);
   const userChats = useSelector(state => {
      const chatsData = state.chats.chatsData;
      return Object.values(chatsData).sort((a, b) => {
            return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
   });
   
   useEffect(() => {
      props.navigation.setOptions({
         headerRight: () => {
            return <HeaderButtons HeaderButtonComponent={CustomHeaderButton}>
               <Item
                  title='New chat'
                  iconName='create-sharp'
                  onPress={() => props.navigation.navigate('NewChat')}
                  // The name in navigate is whatever we called it in the MainNavigator screens
               />
            </HeaderButtons>
         }
      });
   }, []);

   useEffect(() => {
      // Will handle the navigation to the chat page
      if (!selectedUser && !selectedUserList) return;

      let chatData;
      let navigationProps;

      if (selectedUser) {
         chatData = userChats.find(chat => !chat.isGroupChat && chat.users.includes(selectedUser));
         // Search the userChats, the chats the user is part of and find one where the users
         // include the selectedUser but only gonna do that if it is not a group chat.
         // If it's not a group chat we know it is a personal chat and if it contains that user
         // then we know it's a personal chat with that user. We can use that chatId
      }

      // if chatData has a value it means that it found a chat in the above if statement, then
      // we can go ahead and use that. Otherwise it's a new chat and it will hit the else block
      if (chatData) {
         navigationProps = { chatId: chatData.key };
      }
      else {
         const chatUsers = selectedUserList || [selectedUser];
         // If the selectedUserList value has been set use that for the chatUsers
         // otherwise fallback and create an array for just that user
         if (!chatUsers.includes(userData.userId)) {
            chatUsers.push(userData.userId);
            // if we're not already part of this array add ourselves
         }

         navigationProps = {
            newChatData: {
               users: chatUsers,
               isGroupChat: selectedUserList !== undefined,
               // chatName
            }
         };

         if (chatName) navigationProps.newChatData.chatName = chatName;
      }

      props.navigation.navigate('ChatScreen', navigationProps);

   }, [props.route?.params]);

   // With FlatList you output some dynamic data, presents the data in a nice Scrollable view 
   /* userChats its an object, it's not an array. We want the values from this. We manage 
      that above in the useSelector which returns the userChats
   */
   return <PageContainer>

            <PageTitle text='Chats' />

            <View>
               <TouchableOpacity
                  onPress={() => props.navigation.navigate('NewChat', { isGroupChat: true })}>
                  <Text style={styles.newGroupText}>New Group</Text>
               </TouchableOpacity>
            </View>

            <FlatList
               data={userChats}
               renderItem={(itemData) => {
                  // A function which is called on every element to return some component
                  const chatData = itemData.item;
                  const chatId = chatData.key;
                  const isGroupChat = chatData.isGroupChat;

                  let title = '';
                  const subTitle = chatData.latestMessageText || 'New chat';
                  let image = '';

                  if (isGroupChat) {
                     title = chatData.chatName;
                     image = chatData.chatImage;
                  }
                  else {
                     const otherUserId = chatData.users.find(uid => uid !== userData.userId);
                     const otherUser = storedUsers[otherUserId];

                     if (!otherUser) return;

                     title = `${otherUser.firstName} ${otherUser.lastName}`;
                     image = otherUser.profilePicture;
                  }

                  return <DataItem
                              title={title}
                              subTitle={subTitle}
                              image={image}
                              onPress={() => props.navigation.navigate('ChatScreen', { chatId })}
                        />
               }}
            />
         </PageContainer>
};

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center'
   },
   newGroupText: {
      color: colors.faceText,
      fontSize: 17,
      marginBottom: 7
   }
});

export default ChatListScreen;