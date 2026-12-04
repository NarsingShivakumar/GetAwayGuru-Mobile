import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text} from 'react-native';
import {useLoginMutation, useSignupMutation} from '../api/authApi';
import {errorMessage, toApiError} from '../../../api/apiError';
import type {SignupInput} from '../types/auth.types';
import {Button} from '../../../shared/components/ui/Button';
import {ScreenHeader} from '../../../shared/components/layout/ScreenHeader';
import {PasswordField} from '../../../shared/components/ui/PasswordField';
import {TextField} from '../../../shared/components/ui/TextField';
import type {RootScreenProps} from '../../../navigation/navigation.types';
import {useTheme} from '../../../theme/useTheme';
import {useCompleteSignIn} from '../hooks/useSignIn';
import {validateSignup, type FieldErrors} from '../utils/signupRules';

export function RegisterScreen({navigation}: RootScreenProps<'Register'>) {
  const theme = useTheme();
  const [form, setForm] = useState<SignupInput>({username: '', email: '', phoneNumber: '', password: ''});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [signup, signupState] = useSignupMutation();
  const [login, loginState] = useLoginMutation();
  const complete = useCompleteSignIn();
  const set = <K extends keyof SignupInput>(k: K) => (v: SignupInput[K]) => setForm(f => ({...f, [k]: v}));

  const submit = async () => {
    const e = validateSignup(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    try {
      const body: SignupInput = {...form, username: form.username.trim(), email: form.email.trim()};
      await signup(body).unwrap();
      const auth = await login({username: body.username, password: body.password}).unwrap();
      await complete(auth);
      navigation.goBack();
    } catch (err) {
      const fields = toApiError(err)?.fields;
      if (fields) setErrors(fields as FieldErrors);
    }
  };

  const apiError = signupState.error ?? loginState.error;

  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: theme.colors.background}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="Create account" subtitle="Takes less than a minute" back />
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <TextField label="Username" value={form.username} onChangeText={set('username')} autoCapitalize="none" error={errors.username} />
        <TextField label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
        <TextField label="Mobile number" value={form.phoneNumber} onChangeText={v => set('phoneNumber')(v.replace(/\D/g, '').slice(0, 10))} keyboardType="number-pad" autoComplete="tel" error={errors.phoneNumber} />
        <PasswordField label="Password" value={form.password} onChangeText={set('password')} autoComplete="new-password" error={errors.password} />
        {apiError ? <Text style={[theme.type.body, {color: theme.colors.error}]}>{errorMessage(apiError)}</Text> : null}
        <Button label="Create account" onPress={submit} loading={signupState.isLoading || loginState.isLoading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  form: {padding: 20, gap: 16},
});
