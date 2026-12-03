import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Heart} from 'lucide-react-native';
import {useAppSelector} from '../../app/store';
import {PressableScale} from '../../components/PressableScale';
import {RemoteImage} from '../../components/RemoteImage';
import {EmptyState} from '../../components/StateViews';
import type {RootStackParamList} from '../../navigation/types';
import {useTheme, useTitles} from '../../theme/useTheme';
import {formatINR} from '../../utils/format';
import type {WishItem} from './wishlistSlice';

export function WishlistScreen() {
  const theme = useTheme();
  const titles = useTitles();
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {items, recent} = useAppSelector(s => s.wishlist);
  const open = (w: WishItem) => nav.navigate('PackageDetail', {id: w.id});

  const renderTile = ({item}: {item: WishItem}) => (
    <PressableScale
      onPress={() => open(item)}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      style={[styles.tile, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, borderColor: theme.colors.border}]}>
      <RemoteImage uri={item.imageUrl} style={[styles.img, {borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg}]} />
      <View style={styles.tileBody}>
        <Text style={theme.type.bodyStrong} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={theme.type.caption} numberOfLines={1}>
          {item.location}
        </Text>
        <Text style={[theme.type.label, {color: theme.colors.primary}]}>from {formatINR(item.price)}</Text>
      </View>
    </PressableScale>
  );

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background, paddingTop: insets.top + 8}]}>
      <Text style={[theme.type.title, styles.title]} accessibilityRole="header">
        {titles.wishlist}
      </Text>
      <FlatList
        data={items}
        keyExtractor={i => i.key}
        numColumns={2}
        columnWrapperStyle={styles.cols}
        contentContainerStyle={styles.list}
        renderItem={renderTile}
        ListEmptyComponent={
          <EmptyState icon={<Heart size={28} color={theme.colors.primary} />} title="Nothing saved yet" message="Tap the heart on any stay or package to keep it here." />
        }
        ListFooterComponent={
          recent.length ? (
            <View style={styles.recent}>
              <Text style={[theme.type.heading, styles.recentTitle]}>Recently viewed</Text>
              <FlatList horizontal data={recent} keyExtractor={i => i.key} renderItem={renderTile} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cols} />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  title: {paddingHorizontal: 16, marginBottom: 12},
  list: {paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1},
  cols: {gap: 12},
  tile: {width: 165, marginBottom: 12, borderWidth: StyleSheet.hairlineWidth, flexGrow: 1, maxWidth: '49%'},
  img: {height: 120},
  tileBody: {padding: 10, gap: 2},
  recent: {marginTop: 12},
  recentTitle: {marginBottom: 10},
});
