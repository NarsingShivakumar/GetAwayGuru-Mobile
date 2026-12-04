import {useCallback} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppSelector} from '../../../store/hooks';
import type {RootStackParamList} from '../../../navigation/navigation.types';
import {useFlags} from '../../../theme/useTheme';

/** Guests can browse; booking requires sign-in and the booking flag. */
export function useBookAction() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const flags = useFlags();
  const signedIn = useAppSelector(s => s.auth.status === 'signedIn');
  const book = useCallback(
    (params: RootStackParamList['Checkout']) => {
      if (!flags.booking) return;
      if (!signedIn) nav.navigate('Login');
      else nav.navigate('Checkout', params);
    },
    [flags.booking, signedIn, nav],
  );
  return {book, bookingEnabled: flags.booking, signedIn};
}
