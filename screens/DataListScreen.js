import React, { useEffect } from 'react';
import { FlatList, Text } from 'react-native';
import { useSelector } from 'react-redux';
import PageContainer from '../components/PageContainer';
import DataItem from '../components/DataItem';

const DataListScreen = props => {

   const storedUsers = useSelector(state => state.users.storedUsers);
   const userData = useSelector(state => state.auth.userData);
   const messagesData = useSelector(state => state.messages.messagesData);
   // All of the chat messages that this user has

   const { title, data, type, chatId } = props.route.params;

   useEffect(() => {
      props.navigation.setOptions({ headerTitle: title });
   }, [title]);

   return <PageContainer>
            <FlatList
               data={data}
               keyExtractor={item => item.messageId || item}
               renderItem={itemData => {
                  let key, onPress, image, title, subTitle, itemType;

                  if (type === 'users') {
                     const uid = itemData.item;
                     const currentUser = storedUsers[uid];
                     
                     if (!currentUser) return;

                     const isLoggedInUser = uid === userData.userId;
                     // If the uid of the element we're on is the same as the user logged in
                     // then we know it's us

                     key = uid;
                     image = currentUser.profilePicture;
                     title = `${currentUser.firstName} ${currentUser.lastName}`;
                     subTitle = currentUser.about;
                     itemType = isLoggedInUser ? undefined : 'link';
                     onPress = isLoggedInUser ? undefined :
                        () => props.navigation.navigate('Contact', { uid, chatId });
                  }
                  else if (type === 'messages') {
                     const likeData = itemData.item;
                     const { chatId, messageId } = likeData;
                     const messagesForChat = messagesData[chatId];
                     // All of the messages that belong to this particular chat that this messages
                     // belongs to

                     if (!messagesForChat) return;

                     const messageData = messagesForChat[messageId];
                     // We have all the data for that particular message
                     const sender = messageData.sentBy && storedUsers[messageData.sentBy];
                     // Retrieving the user data for the user that sent this message
                     const name = sender && `${sender.firstName} ${sender.lastName}`;

                     key = messageId;
                     title = name;
                     subTitle = messageData.text;
                     itemType = '';
                     onPress = () => {};
                  }

                  return <DataItem
                           key={key}
                           onPress={onPress}
                           image={image}
                           title={title}
                           subTitle={subTitle}
                           type={itemType}
                         />
               }}
            />
          </PageContainer>
};

export default DataListScreen;