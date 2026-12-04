import React, {useMemo} from 'react';
import {DarkTheme, DefaultTheme, NavigationContainer, type Theme} from '@react-navigation/native';
import {useAppSelector} from '../store/hooks';
import {useTheme} from '../theme/useTheme';
import {AdminNavigator} from './AdminNavigator';
import {UserNavigator} from './UserNavigator';

/** Picks the navigator by role: admins get the admin stack, everyone else the traveller stack. */
export function RootNavigator() {
  const theme = useTheme();
  const isAdmin = useAppSelector(s => s.auth.status === 'signedIn' && s.auth.role === 'ADMIN');
  const navTheme: Theme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: theme.isDark,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.accent,
      },
    };
  }, [theme]);

  // Re-keyed so signing in/out starts the other navigator from its own first screen.
  return (
    <NavigationContainer key={isAdmin ? 'admin' : 'user'} theme={navTheme}>
      {isAdmin ? <AdminNavigator /> : <UserNavigator />}
    </NavigationContainer>
  );
}
