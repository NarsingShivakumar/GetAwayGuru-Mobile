import React from 'react';
import {Pressable, type PressableProps, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & {style?: StyleProp<ViewStyle>; scaleTo?: number};

/** Press feedback that runs on the UI thread. */
export function PressableScale({style, scaleTo = 0.97, onPressIn, onPressOut, children, ...rest}: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({transform: [{scale: scale.value}]}));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={e => {
        scale.value = withSpring(scaleTo, {damping: 18, stiffness: 300});
        onPressIn?.(e);
      }}
      onPressOut={e => {
        scale.value = withSpring(1, {damping: 14, stiffness: 220});
        onPressOut?.(e);
      }}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}
