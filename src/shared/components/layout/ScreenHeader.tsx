import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ChevronLeft} from 'lucide-react-native';
import {PressableScale} from '../ui/PressableScale';
import {useTheme} from '../../../theme/useTheme';

export function ScreenHeader({title, subtitle, back, right}: {title: string; subtitle?: string; back?: boolean; right?: React.ReactNode}) {
  const theme = useTheme();
  const nav = useNavigation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, {paddingTop: insets.top + 8, backgroundColor: theme.colors.background}]}>
      {back ? (
        <PressableScale
          onPress={() => nav.goBack()}
          style={[styles.back, {backgroundColor: theme.colors.surface, borderColor: theme.colors.border}]}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <ChevronLeft size={22} color={theme.colors.textPrimary} />
        </PressableScale>
      ) : null}
      <View style={styles.flex}>
        <Text style={theme.type.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={theme.type.caption}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12},
  back: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth},
  flex: {flex: 1},
});
