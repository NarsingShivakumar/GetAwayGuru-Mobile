import React, {useState} from 'react';
import {StyleSheet, Text, TextInput, View, type TextInputProps} from 'react-native';
import {useTheme} from '../../../theme/useTheme';

type Props = Omit<TextInputProps, 'style'> & {label: string; error?: string; right?: React.ReactNode};

export function TextField({label, error, right, onFocus, onBlur, ...rest}: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <Text style={theme.type.label}>{label}</Text>
      <View>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={theme.colors.textSecondary}
        onFocus={e => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          theme.type.body,
          styles.input,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            borderColor: error ? theme.colors.error : focused ? theme.colors.primary : theme.colors.border,
            paddingRight: right ? 52 : 14,
          },
        ]}
      />
      {right ? <View style={styles.right}>{right}</View> : null}
      </View>
      {error ? (
        <Text style={[theme.type.caption, {color: theme.colors.error}]} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: 6},
  input: {minHeight: 52, paddingHorizontal: 14, borderWidth: 1.5},
  right: {position: 'absolute', right: 4, top: 0, bottom: 0, width: 48, alignItems: 'center', justifyContent: 'center'},
});
