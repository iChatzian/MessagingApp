import { StyleSheet, View } from 'react-native';

const PageContainer = props => {
   return <View style={{ ...styles.container, ...props.style }}>
      { props.children }
   </View>
};

/* We're setting the style to be only the styles.container object.
   If we want to use another backgroundColor or padding or anything when we use
   it for another page we can do it by creating a new object for the style which 
   contains the existing styles and the styles from the page we need to change.
   
   Spread operator which takes all of the contents (properties) of this object
   and paste it in here and then we say props.style
   
   We say use all of all of style of the first object but also add any of the style
   of the second object. Anything that is in the props.style will override anything 
   if it also appears in styles.container
*/

const styles = StyleSheet.create({
   container: {
      paddingHorizontal: 20,
      flex: 1, // It's needed so that it takes all the height of the page
      backgroundColor: 'white'
   }
});

export default PageContainer;