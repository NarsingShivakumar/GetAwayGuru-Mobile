import React, {useState} from 'react';
import {FlatList, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {ChevronLeft} from 'lucide-react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {WishButton} from '../../wishlist';
import type {Listing} from '../utils/listing';
import {useTheme} from '../../../theme/useTheme';

type Props = {
  listing: Listing;
  gallery: string[];
  children: React.ReactNode;
  /** Sticky price / booking bar. */
  footer: React.ReactNode;
};

/** Shared detail scaffold: paged gallery with parallax, floating actions, sticky CTA. */
export function DetailLayout({listing, gallery, children, footer}: Props) {
  const theme = useTheme();
  const nav = useNavigation();
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const galleryH = Math.round(width * 0.82);
  const [pageIndex, setPageIndex] = useState(0);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });
  const parallax = useAnimatedStyle(() => ({
    transform: [
      {translateY: interpolate(scrollY.value, [-150, 0, galleryH], [-75, 0, galleryH * 0.4], Extrapolation.CLAMP)},
      {scale: interpolate(scrollY.value, [-150, 0], [1.3, 1], Extrapolation.CLAMP)},
    ],
  }));
  const topBar = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [galleryH - 120, galleryH - 60], [0, 1], Extrapolation.CLAMP),
  }));
  const images = gallery.length ? gallery : [listing.imageUrl];

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{paddingBottom: 120 + insets.bottom}} showsVerticalScrollIndicator={false}>
        <Animated.View style={[{height: galleryH}, parallax]}>
          <FlatList
            horizontal
            pagingEnabled
            data={images}
            keyExtractor={(u, i) => `${i}-${u}`}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e => setPageIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({item, index}) => (
              <RemoteImage uri={item} style={{width, height: galleryH}} accessibilityLabel={`${listing.title} photo ${index + 1} of ${images.length}`} />
            )}
          />
          <LinearGradient colors={['rgba(0,0,0,0.45)', 'transparent', 'transparent']} style={StyleSheet.absoluteFill} pointerEvents="none" />
          {images.length > 1 ? (
            <View style={styles.dots} accessibilityLabel={`Photo ${pageIndex + 1} of ${images.length}`}>
              {images.map((u, i) => (
                <View key={`${i}-${u}`} style={[styles.dot, {width: i === pageIndex ? 18 : 6, backgroundColor: i === pageIndex ? '#FFFFFF' : 'rgba(255,255,255,0.55)'}]} />
              ))}
            </View>
          ) : null}
        </Animated.View>
        <View style={[styles.sheet, {backgroundColor: theme.colors.background, borderTopLeftRadius: 28, borderTopRightRadius: 28}]}>{children}</View>
      </Animated.ScrollView>

      <Animated.View style={[styles.topBar, {height: insets.top + 60, backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border}, topBar]} pointerEvents="none">
        <Text style={[theme.type.heading, styles.topTitle, {marginTop: insets.top}]} numberOfLines={1}>
          {listing.title}
        </Text>
      </Animated.View>
      <View style={[styles.actions, {top: insets.top + 8}]}>
        <PressableScale onPress={() => nav.goBack()} style={styles.round} accessibilityRole="button" accessibilityLabel="Go back">
          <ChevronLeft size={24} color="#FFFFFF" />
        </PressableScale>
        <WishButton item={listing} />
      </View>

      <View style={[styles.footer, {paddingBottom: insets.bottom + 12, backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border}]}>{footer}</View>
    </View>
  );
}

export function DetailSection({title, children}: {title: string; children: React.ReactNode}) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[theme.type.heading, styles.sectionTitle]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  sheet: {marginTop: -24, paddingTop: 22, paddingHorizontal: 16},
  dots: {position: 'absolute', bottom: 36, alignSelf: 'center', flexDirection: 'row', gap: 6},
  dot: {height: 6, borderRadius: 3},
  topBar: {position: 'absolute', top: 0, left: 0, right: 0, borderBottomWidth: StyleSheet.hairlineWidth, justifyContent: 'center'},
  topTitle: {paddingHorizontal: 72, textAlign: 'center'},
  actions: {position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between'},
  round: {width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center'},
  footer: {position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', gap: 12},
  section: {marginTop: 22},
  sectionTitle: {marginBottom: 10},
});
