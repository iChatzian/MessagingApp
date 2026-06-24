import 'react-native-gesture-handler';
import { LogBox, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';
import * as Font from 'expo-font';
import { MenuProvider } from 'react-native-popup-menu';

import AppNavigator from './navigation/AppNavigator';
import { store } from './store/store';
import AsyncStorage from '@react-native-async-storage/async-storage';

LogBox.ignoreLogs(['You are initializing Firebase Auth for React Native']);
// AsyncStorage.clear();

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsLoaded, setAppIsLoaded] = useState(false);

  useEffect(() => {
    const prepare = async function () {
      try {
        await Font.loadAsync({
          "black": require('./assets/fonts/FiraSans-Black.ttf'),
          "blackItalic": require('./assets/fonts/FiraSans-BlackItalic.ttf'),
          "bold": require('./assets/fonts/FiraSans-Bold.ttf'),
          "boldItalic": require('./assets/fonts/FiraSans-BoldItalic.ttf'),
          "italic": require('./assets/fonts/FiraSans-Italic.ttf'),
          "light": require('./assets/fonts/FiraSans-Light.ttf'),
          "lightItalic": require('./assets/fonts/FiraSans-LightItalic.ttf'),
          "medium": require('./assets/fonts/FiraSans-Medium.ttf'),
          "mediumItalic": require('./assets/fonts/FiraSans-MediumItalic.ttf'),
          "regular": require('./assets/fonts/FiraSans-Regular.ttf'),
          "thin": require('./assets/fonts/FiraSans-Thin.ttf'),
          "thinItalic": require('./assets/fonts/FiraSans-ThinItalic.ttf')
        });
      }
      catch(err) {
        console.error(err);
      }
      finally {
        setAppIsLoaded(true);
      }
    };
    
    prepare();
  }, []); // Run only on the first render

  const onLayout = useCallback(async () => {
    if (appIsLoaded) await SplashScreen.hideAsync();
  }, [appIsLoaded]);

  if (!appIsLoaded) return null;
  // stabilityCheck='never' for warning in the console. property inside Provider 
  return (
    <Provider store={store} stabilityCheck='never'>
      <SafeAreaProvider
        style={styles.container}
        onLayout={onLayout}
      >
          <MenuProvider>
            <AppNavigator />
          </MenuProvider>

      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  label: {
    color: 'black',
    fontSize: 18,
    fontFamily: 'black'
  }
});
