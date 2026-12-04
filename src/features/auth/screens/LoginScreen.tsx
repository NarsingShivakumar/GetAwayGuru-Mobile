import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {X} from 'lucide-react-native';
import {useLoginMutation} from '../api/authApi';
import {errorMessage} from '../../../api/apiError';
import type {LoginInput} from '../types/auth.types';
import {Button} from '../../../shared/components/ui/Button';
import {PasswordField} from '../../../shared/components/ui/PasswordField';
import {TextField} from '../../../shared/components/ui/TextField';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useTheme} from '../../../theme/useTheme';
import {useCompleteSignIn} from '../hooks/useSignIn';

export function LoginScreen({navigation}: RootScreenProps<'Login'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState<LoginInput>({username: '', password: ''});
  const [errors, setErrors] = useState<Partial<Record<keyof LoginInput, string>>>({});
  const [login, {isLoading, error}] = useLoginMutation();
  const complete = useCompleteSignIn();

  const submit = async () => {
    const next: typeof errors = {};
    if (form.username.trim().length < 4) next.username = 'Enter your username';
    if (form.password.length < 8) next.password = 'Password has at least 8 characters';
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const auth = await login({username: form.username.trim(), password: form.password}).unwrap();
      await complete(auth);
      // Admins land in the admin navigator (the tree swaps on sign-in); travellers return to where they were.
      if (auth.role !== 'ADMIN') navigation.goBack();
    } catch {
      // error rendered from mutation state
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: theme.colors.background}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.flexGrow} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[theme.colors.primary, theme.colors.secondary]} style={[styles.hero, {paddingTop: insets.top + 12}]}>
          <Pressable onPress={() => navigation.goBack()} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
            <X size={24} color={theme.colors.onPrimary} />
          </Pressable>
          <Text style={[theme.type.display, {color: theme.colors.onPrimary}]}>Welcome back</Text>
          <Text style={[theme.type.body, {color: theme.colors.onPrimary, opacity: 0.85}]}>Sign in to book and manage your trips.</Text>
        </LinearGradient>
        <View style={[styles.form, {backgroundColor: theme.colors.background}]}>
          <TextField label="Username" value={form.username} onChangeText={username => setForm(f => ({...f, username}))} autoCapitalize="none" autoComplete="username" textContentType="username" error={errors.username} />
          <PasswordField
            label="Password"
            value={form.password}
            onChangeText={password => setForm(f => ({...f, password}))}
            autoComplete="password"
            textContentType="password"
            error={errors.password}
            onSubmitEditing={submit}
          />
          {error ? (
            <Text style={[theme.type.body, {color: theme.colors.error}]} accessibilityLiveRegion="assertive">
              {errorMessage(error)}
            </Text>
          ) : null}
          <Button label="Sign in" onPress={submit} loading={isLoading} />
          <Button label="Create an account" variant="ghost" onPress={() => navigation.replace('Register')} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  flexGrow: {flexGrow: 1},
  hero: {paddingHorizontal: 20, paddingBottom: 48, gap: 6},
  close: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10, marginBottom: 12},
  form: {marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 16, flexGrow: 1},
});
