import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import React, { useEffect, useRef, useState } from 'react'; // Because we're returning some JSX code
import { ActivityIndicator, Platform, View } from 'react-native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import Ionicons from '@expo/vector-icons/Ionicons';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import { child, get, getDatabase, off, onValue, ref } from 'firebase/database';

import ChatListScreen from '../screens/ChatListScreen';
import ChatSettingsScreen from '../screens/ChatSettingsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ChatScreen from '../screens/ChatScreen';
import NewChatScreen from '../screens/NewChatScreen';
import colors from '../constants/colors';
import { getFirebaseApp } from '../utils/firebaseHelper';
import { setChatsData } from '../store/chatSlice';
import commonStyles from '../constants/commonStyles';
import { setStoredUsers } from '../store/userSlice';
import { setChatMessages, setLikedMessages } from '../store/messagesSlice';
import ContactScreen from '../screens/ContactScreen';
import DataListScreen from '../screens/DataListScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabNavigator = function () {
  return (
    <Tab.Navigator screenOptions={{
      headerTitle: '',
      headerShadowVisible: false
    }}>
      <Tab.Screen
        name='ChatList'
        component={ChatListScreen}
        options={{
          tabBarLabel: 'Chats',
          tabBarLabelPosition: 'beside-icon',
          tabBarIcon: ({ color, size }) => (   // const { color, size } = props;
            <Ionicons name="chatbubbles-outline" size={size} color={color} />
          )
        }}
      />
      <Tab.Screen
        name='Settings'
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarLabelPosition: 'beside-icon',
          tabBarIcon: ({ color, size }) => (   // props is passed, then we destructure the object
            <SimpleLineIcons name="settings" size={size} color={color} />
          )
        }}
      />
    </Tab.Navigator>
  );
};

/*  DESTRUCTURING
    props above is essentially an object. 
    const color = props.color;
    const size = props.size; 
    When you have an object you can destructure properties const { color, size } = props;
    That will take color and size properties from the props object and create new variables.
    Extracts these properties from the props object.
*/

const StackNavigator = function () {
  return (
      <Stack.Navigator>
        <Stack.Group>
          <Stack.Screen
            name='Home'
            component={TabNavigator}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name='ChatScreen'
            component={ChatScreen}
            options={{
              headerTitle: '',
              headerTitleStyle: { fontWeight: 'bold' },
              headerBackTitle: 'Go back',
              headerTitleAlign: 'center'
            }}
          />

          <Stack.Screen
            name='ChatSettings'
            component={ChatSettingsScreen}
            options={{
              gestureEnabled: true,
              headerTitle: '',
              headerShadowVisible: false,
              // headerStyle: { backgroundColor: '#6a51ae' },
              // headerTintColor: '#fff',
              // headerTitleStyle: { fontWeight: 'bold' },
              headerBackTitle: 'Go back'
              // headerTitleAlign: 'center',
            }}
          />

          <Stack.Screen
            name='Contact'
            component={ContactScreen}
            options={{
              headerTitle: 'Contact info',
              gestureEnabled: true,
              headerTitleStyle: { fontWeight: 'bold' },
              headerBackTitle: 'Go back',
              headerTitleAlign: 'center'
            }}
          />

          <Stack.Screen
            name='DataList'
            component={DataListScreen}
            options={{
              headerTitle: '',
              headerTitleAlign: 'center',
              headerBackTitle: 'Go back',
              headerTitleStyle: { fontWeight: 'bold' }
            }}
          />
        </Stack.Group>

        <Stack.Group
          screenOptions={{
            presentation: 'containedModal',
            headerTitleAlign: 'center',
            headerTintColor: colors.charcoal,
            headerTitleStyle: { fontWeight: 'bold' }
          }}
        >
          <Stack.Screen
            name='NewChat'
            component={NewChatScreen}
          />
        </Stack.Group>
      </Stack.Navigator>
  );
};

const MainNavigator = function (props) {

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(true);

  const userData = useSelector(state => state.auth.userData);
  const storedUsers = useSelector(state => state.users.storedUsers);

  const [expoPushToken, setExpoPushToken] = useState('');
  // console.log(expoPushToken);
  // const [notification, setNotification] = useState(undefined);

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => token && setExpoPushToken(token));

    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      // Handle received notification
      // setNotification(notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const { data } = response.notification.request.content;
      const chatId = data['chatId'];

      if (chatId) {
        const pushAction = StackActions.push('ChatScreen', { chatId });
        navigation.dispatch(pushAction);
      }
      else {
        console.log('No chat id sent with notification');
      }
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    console.log('Subscribing to firebase listeners');

    const app = getFirebaseApp();
    const dbRef = ref(getDatabase(app));
    const userChatsRef = child(dbRef, `userChats/${userData.userId}`);
    const refs = [userChatsRef];

    onValue(userChatsRef, (querySnapshot) => {
      const chatIdsData = querySnapshot.val() || {};
      // chatIdsData contains a pair of key - values, we only want the values (the chatIds)
      const chatIds = Object.values(chatIdsData);  

      const chatsData = {};
      let chatsFoundCount = 0;

      for (let i = 0; i < chatIds.length; i++) {
        const chatId = chatIds[i];
        const chatRef = child(dbRef, `chats/${chatId}`);
        refs.push(chatRef);

        onValue(chatRef, (chatSnapshot) => {
          chatsFoundCount++;

          const data = chatSnapshot.val();

          if (data) {

            if (!data.users.includes(userData.userId)) return;

            data.key = chatSnapshot.key; 
            // key is the root node, the chatId
            // Adding the key as an extra property so that we can use the key 
            // as the chatId elsewhere on our code.

            data.users.forEach(userId => {
              if (storedUsers[userId]) return;

              const userRef = child(dbRef, `users/${userId}`);

              get(userRef).then(userSnapshot => {
                const userSnapshotData = userSnapshot.val();
                dispatch(setStoredUsers({ newUsers: { userSnapshotData } }));
                // userSlice is expecting an object because we're iterating on its values
                // so we pass the property newUsers with the value of userSnapshotData as an object
              });

              refs.push(userRef);
            });

            // Add it to our chatsData object
            chatsData[chatSnapshot.key] = data;
            // chatsData should now contain the data of all of our chats
          }
          // chatIds, all the of id's of the chats we're part of.
          // If we found the same amount or more of the number of chatIds we have
          // that means we've loaded all the chats. Then dispatch this action.
          if (chatsFoundCount >= chatIds.length) {
            dispatch(setChatsData({ chatsData }));
            setIsLoading(false);
          }
        });

        const messagesRef = child(dbRef, `messages/${chatId}`);
        refs.push(messagesRef);

        onValue(messagesRef, messagesSnapshot => {
          const messagesData = messagesSnapshot.val();

          // dispatch an action to our messages reducer
          dispatch(setChatMessages({ chatId, messagesData }));
        });

        if (chatsFoundCount == 0) setIsLoading(false);
      }
    });

    const userLikedMessagesRef = child(dbRef, `userLikedMessages/${userData.userId}`);
    refs.push(userLikedMessagesRef);
    onValue(userLikedMessagesRef, querySnapshot => {
      const likedMessages = querySnapshot.val() ?? {};
      // If querySnapshot.val() doesn't exist or is empty then set it to an empty object
      dispatch(setLikedMessages({ likedMessages }));
    });

    // useEffect has a return function. Will execute when this useEffect is about to terminate.
    // Whenever we are done with this it will run this code
    return () => {
      console.log('Unsubscribing firebase listeners');
      refs.forEach(ref => off(ref));
    };
  }, []);

  if (isLoading) {
    <View style={commonStyles.center}>
      <ActivityIndicator size={'large'} color={colors.lightGrey} />
    </View>
  }

   return (
        <StackNavigator />
   );
};

export default MainNavigator;

async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('myNotificationChannel', {
      name: 'A channel is needed for the permissions prompt to appear',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      alert('Failed to get push token for push notification!');
      return;
    }
    token = (await Notifications.getExpoPushTokenAsync()).data;
  }
  else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
};