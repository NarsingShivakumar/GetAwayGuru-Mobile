import React, {useEffect} from 'react';
import {View, type DimensionValue, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, cancelAnimation} from 'react-native-reanimated';
import {useTheme} from '../../../theme/useTheme';

export function Skeleton({width, height, radius, style}: {width: DimensionValue; height: DimensionValue; radius?: number; style?: StyleProp<ViewStyle>}) {
  const theme = useTheme();
  const pulse = useSharedValue(0.55);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, {duration: 750, easing: Easing.inOut(Easing.quad)}), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const animated = useAnimatedStyle(() => ({opacity: pulse.value}));
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{width, height, borderRadius: radius ?? theme.radius.sm, backgroundColor: theme.colors.skeleton}, animated, style]}
    />
  );
}

/** Matches ListingCard so content does not jump when it arrives. */
export function ListingCardSkeleton({width}: {width?: number}) {
  const theme = useTheme();
  return (
    <View style={{width, marginBottom: theme.spacing.md}}>
      <Skeleton width="100%" height={180} radius={theme.radius.lg} />
      <Skeleton width="70%" height={16} style={{marginTop: 12}} />
      <Skeleton width="45%" height={12} style={{marginTop: 8}} />
      <Skeleton width="35%" height={18} style={{marginTop: 10}} />
    </View>
  );
}
