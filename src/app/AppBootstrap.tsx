import React, {useEffect, useState} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {RootNavigator} from '../navigation/RootNavigator';
import {useConfigSync} from '../features/remoteConfig';
import {SplashScreen} from '../shared/components/feedback/SplashScreen';
import {CelebrationHost} from '../shared/components/festive/CelebrationHost';
import {useTheme} from '../theme/useTheme';
import {restorePersisted, startPersistence} from '../store/persistence';
import {store} from '../store';

/** Restores persisted state, starts config sync and shows the splash over the app until it is ready. */
export function AppBootstrap() {
  const theme = useTheme();
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    restorePersisted(store.dispatch, store.getState).finally(() => {
      stop = startPersistence(store);
      setReady(true);
    });
    return () => stop?.();
  }, []);

  useConfigSync(ready);

  return (
    <View style={styles.flex}>
      <StatusBar barStyle={splashDone ? (theme.isDark ? 'light-content' : 'dark-content') : 'light-content'} />
      {/* The app mounts as soon as it is ready; the splash fades out on top of it. */}
      {ready ? (
        <>
          <RootNavigator />
          <CelebrationHost />
        </>
      ) : null}
      {splashDone ? null : <SplashScreen ready={ready} onDone={() => setSplashDone(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
});
