import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {RefreshCw} from 'lucide-react-native';
import {AppLottie} from '../media/AppLottie';
import {Button} from '../ui/Button';
import {useTheme} from '../../../theme/useTheme';

export function EmptyState({title, message, actionLabel, onAction, icon}: {title: string; message?: string; actionLabel?: string; onAction?: () => void; icon?: React.ReactNode}) {
  const theme = useTheme();
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      {icon ? <View style={[styles.iconCircle, {backgroundColor: theme.colors.primarySoft}]}>{icon}</View> : null}
      <Text style={[theme.type.heading, styles.center]}>{title}</Text>
      {message ? <Text style={[theme.type.body, styles.center, {color: theme.colors.textSecondary}]}>{message}</Text> : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.btn} /> : null}
    </View>
  );
}

export function ErrorState({message, onRetry, compact}: {message: string; onRetry?: () => void; compact?: boolean}) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, compact && styles.compact]} accessibilityLiveRegion="polite">
      {!compact ? <AppLottie fileName="error" size={110} /> : null}
      <Text style={[theme.type.heading, styles.center]}>Couldn’t load this</Text>
      <Text style={[theme.type.body, styles.center, {color: theme.colors.textSecondary}]}>{message}</Text>
      {onRetry ? (
        <Button label="Try again" onPress={onRetry} variant="secondary" icon={<RefreshCw size={18} color={theme.colors.primary} />} style={styles.btn} />
      ) : null}
    </View>
  );
}

export function LoadingState({label = 'Loading'}: {label?: string}) {
  const theme = useTheme();
  return (
    <View style={styles.wrap} accessibilityLabel={label} accessibilityRole="progressbar">
      <AppLottie fileName="loading" size={90} loop />
      <Text style={theme.type.caption}>{label}…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10, flexGrow: 1},
  compact: {padding: 16, flexGrow: 0},
  center: {textAlign: 'center'},
  btn: {marginTop: 8, alignSelf: 'center'},
  iconCircle: {width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 6},
});
