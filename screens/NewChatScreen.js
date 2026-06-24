import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import Fontisto from '@expo/vector-icons/Fontisto';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useDispatch, useSelector } from 'react-redux';

import { HeaderButtons, Item } from 'react-navigation-header-buttons';
import CustomHeaderButton from '../components/CustomHeaderButton';
import colors from '../constants/colors';
import PageContainer from '../components/PageContainer';
import commonStyles from '../constants/commonStyles';
import { searchUsers } from '../utils/actions/userActions';
import DataItem from '../components/DataItem';
import { setStoredUsers } from '../store/userSlice';
import ProfileImage from '../components/ProfileImage';

const NewChatScreen = props => {

   const dispatch = useDispatch();

   const [isLoading, setIsLoading] = useState(false);
   const [users, setUsers] = useState();
   const [noResultsFound, setNoResultsFound] = useState(false);
   const [searchTerm, setSearchTerm] = useState('');
   const [chatName, setChatName] = useState('');
   const [selectedUsers, setSelectedUsers] = useState([]);

   const userData = useSelector(state => state.auth.userData);
   const storedUsers = useSelector(state => state.users.storedUsers);

   const selectedUsersFlatList = useRef();

   const chatId = props.route.params && props.route.params.chatId;
   // Should give us the list of user id's for the users that are already part of this chat
   const existingUsers = props.route.params && props.route.params.existingUsers;
   const isGroupChat = props.route.params && props.route.params.isGroupChat;
   // If route.params is set then also check for the isGroupChat property
   const isGroupChatDisabled = selectedUsers.length === 0 || (isNewChat && chatName === '');

   const isNewChat = !chatId; // If there is no chatId we're assuming it's a new chat

   useEffect(() => {
      props.navigation.setOptions({
         headerLeft: () => {
            return <HeaderButtons HeaderButtonComponent={CustomHeaderButton}>
               <Item
                  title='Close'
                  onPress={() => props.navigation.goBack()}
                  buttonStyle={{
                     backgroundColor: colors.blueGray,
                     color: colors.alabasterWhite,
                     paddingHorizontal: 20,
                     paddingVertical: 9,
                     borderRadius: 20
                  }}
               />
            </HeaderButtons>
         },
         headerRight: () => {
            return <HeaderButtons HeaderButtonComponent={CustomHeaderButton}>
               {
                  isGroupChat &&
                  <Item
                     title={isNewChat ? 'Create' : 'Add'}
                     disabled={isGroupChatDisabled}
                     color={isGroupChatDisabled ? colors.lightGrey : colors.blueGray}
                     onPress={() => {
                        const screenName = isNewChat ? 'ChatList' : 'ChatSettings';
                        props.navigation.navigate(screenName, {
                           selectedUsers,   
                           chatName,
                           chatId         
                        });
                     }}
                  />
               }
            </HeaderButtons>
         },
         headerTitle: isGroupChat ? 'Add Participants' : 'New Chat'
      });
   }, [chatName, selectedUsers]); 

   // Automatically search every time when the search input changes
   // The code inside here will run every time searchTerm is changed 
   useEffect(() => {
      const delaySearch = setTimeout(async () => {
         if (!searchTerm || searchTerm === '') {
            setUsers();
            setNoResultsFound(false);
            return;
         }

         setIsLoading(true);

         const usersResult = await searchUsers(searchTerm);
         delete usersResult[userData.userId];
         // Update the users state variable with the usersResult
         setUsers(usersResult); // Now we can use the users state variable on FlatList

         if (Object.keys(usersResult).length === 0)
            setNoResultsFound(true);
         else {
            setNoResultsFound(false);
            // We're passing data in the userSlice with the name newUsers
            dispatch(setStoredUsers({ newUsers: usersResult }));
         }

         setIsLoading(false);
      }, 500);

         // When all of this is re rendered (when the searchTerm changes) we wanna
         // destroy the previous timer.
         // In useEffect you can return something a block of code that runs when the 
         // useEffect is destroyed.  
         return () => clearTimeout(delaySearch); 
   }, [searchTerm]);

   // use navigateDeprecated if it doesn't work
   const userPressed = userId => {
      if (isGroupChat) {
         const newSelectedUsers = selectedUsers.includes(userId) ?
            selectedUsers.filter(id => id !== userId) :
            selectedUsers.concat(userId);
            // We're using concat and not push method because the push will modify the
            // selectedUsers array and you can't modify state variables.
            // We have to use concat and concat will return a new array rather than
            // modifying the selectedUsers array.

         // Update the selectedUsers state variable
         setSelectedUsers(newSelectedUsers);
      }
      else {
         props.navigation.navigate('ChatList', {
            selectedUserId: userId
         });
      }
   }; 

   return <PageContainer>

      {
         isNewChat && isGroupChat &&
         <View style={styles.chatNameContainer}>
            <View style={styles.inputContainer}>
               <TextInput
                  style={styles.textbox}
                  placeholder='Enter a name for your chat'
                  autoCorrect={false}
                  autoComplete='false'
                  value={chatName}
                  onChangeText={text => setChatName(text)}
               />
            </View>
         </View>
      }
         
            
      {
         isGroupChat &&
         <View style={styles.selectedUsersContainer}>
            <FlatList
               style={styles.selectedUsersList}
               data={selectedUsers}
               horizontal={true}
               keyExtractor={item => item}
               contentContainerStyle={{ alignItems: 'center' }}
               ref={ref => selectedUsersFlatList.current = ref}
               onContentSizeChange={() => selectedUsersFlatList.current.scrollToEnd()}
               renderItem={itemData => {
                  const userId = itemData.item;
                  const userData = storedUsers[userId];
                  return <ProfileImage
                           style={styles.selectedUserStyle}
                           size={55}
                           uri={userData.profilePicture}
                           onPress={() => userPressed(userId)}
                           showRemoveButton={true}
                           />
               }}
            />
         </View>
      }

      <View style={styles.searchContainer}>
         <Fontisto name="search" size={15} color={colors.lightGrey} />

         <TextInput
            placeholder='Search'
            style={styles.searchBox}
            onChangeText={text => setSearchTerm(text)}
            // text is passed in automatically from the onChangeText
         />
      </View>

      {
         isLoading &&
         <View style={commonStyles.center}>
            <ActivityIndicator size={'large'} color={colors.blueGray} />
         </View>
      }

      {/* FlatList is kind of the same as ScrollView as it provides a scrollable container. 
      You use a FlatList when you don't know how many results gonna be there, when you have
      a large number of results. */}
      {
         !isLoading && !noResultsFound && users &&
         <FlatList 
            data={Object.keys(users)}
            // Object.keys will return all the keys for the users Object (the users id's)
            // will return an array of user id's
            renderItem={itemData => {
               // Function that will be executed for every item in the data property
               // and will do something with it. Render some component
               const userId = itemData.item;
               // itemData.item will contain the item we currently iterating over 
               // from data, in this case that particular userId
               const userData = users[userId];

               // If the existingUsers contains that userId we just return
               if (existingUsers && existingUsers.includes(userId)) return;

               return <DataItem
                           title={`${userData.firstName} ${userData.lastName}`}
                           subTitle={userData.about}
                           image={userData.profilePicture}
                           onPress={() => userPressed(userId)}
                           type={isGroupChat ? 'checkbox' : ''}
                           isChecked={selectedUsers.includes(userId)}
                      />
            }}
         />
      }

      {
         !isLoading && noResultsFound && (
            <View style={commonStyles.center}>
               <Fontisto
                  name="question"
                  size={55}
                  color={colors.blueGray}
                  style={styles.noResultsIcon}
               />
               <Text style={styles.noResultsText}>No users found!</Text>
            </View>
         )
      }

      {
         !isLoading && !users && (
            <View style={commonStyles.center}>
               <FontAwesome
                  name="users"
                  size={60}
                  color={colors.blueGray}
                  style={styles.noResultsIcon}
               />
               <Text style={styles.noResultsText}>Enter a name to search for a user!</Text>
            </View>
         )
      }

   </PageContainer>
};

const styles = StyleSheet.create({
   searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.extraLightGrey,
      height: 40,
      marginVertical: 8,
      paddingHorizontal: 8,
      // paddingVertical: 5,
      borderRadius: 5
   },
   searchBox: {
      marginLeft: 8,
      fontSize: 15,
      color: colors.charcoal,
      width: '100%'
   },
   noResultsIcon: {
      marginBottom: 20
   },
   noResultsText: {
      color: colors.textColor,
      fontFamily: 'regular',
      letterSpacing: 0.3
   },
   chatNameContainer: {
      paddingVertical: 10
   },
   inputContainer: {
      width: '100%',
      paddingHorizontal: 10,
      paddingVertical: 15,
      backgroundColor: colors.alabasterWhite,
      flexDirection: 'row',
      borderRadius: 3
   },
   textbox: {
      color: colors.textColor,
      width: '100%',
      fontFamily: 'regular',
      letterSpacing: 0.3
   },
   selectedUsersContainer: {
      height: 60,
      justifyContent: 'center'
   },
   selectedUsersList: {
      height: '100%',
      paddingTop: 10
   },
   selectedUserStyle: {
      marginRight: 10,
      marginBottom: 10
   }
});

export default NewChatScreen;