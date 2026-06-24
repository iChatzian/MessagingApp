import React, { useRef } from 'react';
import { Image, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';
import colors from '../constants/colors';
import { Menu, MenuOption, MenuOptions, MenuTrigger } from 'react-native-popup-menu';
import uuid from 'react-native-uuid';
import * as Clipboard from 'expo-clipboard';
import { Feather, FontAwesome6, Fontisto, Ionicons } from '@expo/vector-icons';
import { likeMessage } from '../utils/actions/chatActions';
import { useSelector } from 'react-redux';

function formatAmPm (dateString) {
      const date = new Date(dateString);
      var hours = date.getHours();
      var minutes = date.getMinutes();
      var ampm = hours >= 12 ? 'pm' : 'am';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      minutes = minutes < 10 ? '0'+minutes : minutes;

   return hours + ':' + minutes + ' ' + ampm;
};

const MenuItem = props => {

   const Icon = props.iconPack ?? Feather;
   // If we pass in an iconPack property use that as the Icon, otherwise fallback to Feather
   // The ?? operator returns the first element. If it's null or undefined it returns the second

   return <MenuOption onSelect={props.onSelect}>
            <View style={styles.menuItemContainer}>
               <Text style={styles.menuText}>{props.text}</Text>
               <Icon name={props.icon} size={18} />
            </View>
          </MenuOption>
};

const Bubble = props => {
   const {
      text, type, messageId, chatId, userId, date, setReply, replyingTo, name, imageUrl
   } = props; 
   // Getting all these from the props

   const likedMessages = useSelector(state => state.messages.likedMessages[chatId] ?? {});
   // We don't want to return all the likedMessages, we return those at this chatId (from props)
   // If there is no chatId and returns null, or if there is a chatId and this still returns null
   // meaning they haven't started any messages for this chat then set it to an empty object
   const storedUsers = useSelector(state => state.users.storedUsers);

   const wrapperStyle = { ...styles.wrapperStyle };
   const bubbleStyle = { ...styles.container };
   const textStyle = { ...styles.text };

   const menuRef = useRef(null);
   const id = useRef(uuid.v4());
   // useRef remembers values and make them exist for the whole life time of the element

   let Container = View;
   let isUserMessage = false;
   const dateString = date && formatAmPm(date);
   // It will only do the formatAmPm if there is a date passed in to the component

   switch (type) {
      case 'system':
         textStyle.color = '#65644a';
         bubbleStyle.backgroundColor = colors.beige;
         bubbleStyle.alignItems = 'center';
         bubbleStyle.marginTop = 10;
         break;
      case 'error':
         bubbleStyle.backgroundColor = colors.red;
         textStyle.color = colors.alabasterWhite;
         bubbleStyle.marginTop = 10;
         break;
      case 'myMessage':
         wrapperStyle.justifyContent = 'flex-end';
         bubbleStyle.backgroundColor = '#e7fed6';
         bubbleStyle.maxWidth = '90%';
         Container = TouchableWithoutFeedback;
         isUserMessage = true;
         break;
      case 'theirMessage':
         wrapperStyle.justifyContent = 'flex-start';
         bubbleStyle.maxWidth = '90%';
         Container = TouchableWithoutFeedback;
         isUserMessage = true;
         break;
      case 'reply':
         bubbleStyle.backgroundColor = '#f2f2f2';
         break;
      case 'info':
         bubbleStyle.backgroundColor = colors.lavender;
         bubbleStyle.alignItems = 'center';
         textStyle.color = colors.textColor;
         break;
      default:
         break;
   }

   const copyToClipboard = async text => {
      try {
         await Clipboard.setStringAsync(text);
      }
      catch (error) {
         console.log(error);
      }
   };

   const isLiked = isUserMessage && likedMessages[messageId] !== undefined;
   const replyingToUser = replyingTo && storedUsers[replyingTo.sentBy];
   // replyingTo is a message so it has the message data and there is a sentBy field on that
   // which is the userId of the person who sent the message
   // replyingToUser will contain the data for the person that sent the message we're replying to

   return (
      <View style={wrapperStyle}>
         <Container
            onLongPress={() => menuRef.current.props.ctx.menuActions.openMenu(id.current)}
            style={{ width: '100%' }}
         >
            <View style={bubbleStyle}>

               { name && type !== 'info' && <Text style={styles.name}>{name}</Text> }

               {
                  replyingToUser &&
                  <Bubble
                     type='reply'
                     text={replyingTo.text}
                     name={`${replyingToUser.firstName} ${replyingToUser.lastName}`}
                  />
               }

               {
                  !imageUrl &&  
                  <Text style={textStyle}>
                     {text}
                  </Text>
               }

               {
                  imageUrl && 
                  <Image source={{ uri: imageUrl }} style={styles.image} />
               }

               {
                  dateString && type !== 'info' && <View style={styles.timeContainer}>
                     { isLiked &&
                        <Fontisto
                           name='heart'
                           size={15}
                           color={colors.red}
                           style={{ marginRight: 6 }}   
                        />
                     }
                     <Text style={styles.time}>{dateString}</Text>
                  </View>
               }

               <Menu name={id.current} ref={menuRef}>
                  <MenuTrigger />

                  <MenuOptions>
                     <MenuItem
                        text='Copy the Text'
                        onSelect={() => copyToClipboard(text)}
                        iconPack={Ionicons}
                        icon='copy-outline' 
                     />
                     <MenuItem
                        text={`${isLiked ? 'Unlike' : 'Like'} message`}
                        onSelect={() => likeMessage(messageId, chatId, userId)}
                        iconPack={Fontisto}
                        icon={isLiked ? 'heart-alt' : 'heart'}
                     />
                     <MenuItem
                        text='Reply'
                        iconPack={FontAwesome6}
                        icon='reply'
                        onSelect={setReply}
                     />
                  </MenuOptions>
               </Menu>
            </View>
         </Container>
      </View>
   );
};

const styles = StyleSheet.create({
   wrapperStyle: {
      flexDirection: 'row',
      justifyContent: 'center'
   },
   container: {
      backgroundColor: 'white',
      color: colors.charcoal,
      borderRadius: 7,
      padding: 7,
      marginBottom: 10,
      borderColor: '#e2dacc',
      borderWidth: 1
   },
   text: {
      fontFamily: 'regular',
      letterSpacing: 0.3
   },
   menuItemContainer: {
      flexDirection: 'row',  // So that text and icon appear side by side
      padding: 5
   },
   menuText: {
      flex: 1, // when we add the icon we want it to be pushed all the way to the end so
      // we need the text to take up all of the available space.
      fontFamily: 'regular',
      letterSpacing: 0.3,
      fontSize: 16,
      color: colors.charcoal
   },
   timeContainer: {
      flexDirection: 'row',
      justifyContent: 'flex-end'
   },
   time: {
      fontFamily: 'regular',
      letterSpacing: 0.3,
      color: colors.grey,
      fontSize: 12
   },
   name: {
      fontFamily: 'medium',
      letterSpacing: 0.3
   },
   image: {
      width: 300,
      height: 300,
      marginBottom: 5
   }
});

export default Bubble;