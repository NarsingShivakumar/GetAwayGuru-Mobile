import React, {useEffect, useState} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {Provider} from 'react-redux';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootNavigator} from '../navigation/RootNavigator';
import {useConfigSync} from '../config/configSync';
import {AppLottie} from '../components/AppLottie';
import {CelebrationHost} from '../components/festive/CelebrationHost';
import {useTheme} from '../theme/useTheme';
import {restorePersisted, startPersistence} from './persistence';
import {store} from './store';

function Root() {
  const theme = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    restorePersisted(store.dispatch).finally(() => {
      stop = startPersistence(store);
      setReady(true);
    });
    return () => stop?.();
  }, []);

  useConfigSync(ready);

  if (!ready) {
    return (
      <View style={[styles.splash, {backgroundColor: theme.colors.primary}]}>
        <Text style={[theme.type.display, {color: theme.colors.onPrimary}]}>
          GetAway<Text style={{color: theme.colors.accent}}>Guru</Text>
        </Text>
        <AppLottie fileName="loading" size={72} loop />
      </View>
    );
  }
  return (
    <>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
      <CelebrationHost />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <Provider store={store}>
          <Root />
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  splash: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12},
});
