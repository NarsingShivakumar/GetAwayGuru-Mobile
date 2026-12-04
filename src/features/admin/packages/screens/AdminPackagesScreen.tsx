import React, {useMemo, useState} from 'react';
import {Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {MapPin, Pencil, Plus, RotateCcw, Search, Trash2, X} from 'lucide-react-native';
import {useAdminPackagesQuery, useArchivePackageMutation, useRestorePackageMutation} from '../api/adminPackagesApi';
import {errorMessage} from '../../../../api/apiError';
import type {TravelPackage} from '../../../catalog';
import {Chip} from '../../../../shared/components/ui/Chip';
import {PressableScale} from '../../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../../shared/components/media/RemoteImage';
import {EmptyState, ErrorState, LoadingState} from '../../../../shared/components/feedback/StateViews';
import type {RootStackParamList} from '../../../../navigation/navigation.types';
import {useTheme} from '../../../../theme/useTheme';
import {formatINR} from '../../../../shared/utils/format';
import {bumpImageRevision} from '../../../../shared/hooks/useImageRevision';
import {CATEGORY_LABEL} from '../../../catalog';
import {REGION_LABEL} from '../utils/packageForm';
import {AdminHeader, Pill, useCardShadow, useToast} from '../../components/adminUi';

type Filter = 'all' | 'live' | 'archived';

export function AdminPackagesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const shadow = useCardShadow();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {data, isLoading, isFetching, isError, error, refetch} = useAdminPackagesQuery({});
  const [archive, {isLoading: archiving}] = useArchivePackageMutation();
  const [restore, {isLoading: restoring}] = useRestorePackageMutation();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const toast = useToast();
  const busy = archiving || restoring;

  const all = useMemo(() => data?.content ?? [], [data]);
  const counts = useMemo(() => ({all: all.length, live: all.filter(p => p.active).length, archived: all.filter(p => !p.active).length}), [all]);
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(p => (filter === 'all' ? true : filter === 'live' ? p.active : !p.active)).filter(p => !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q));
  }, [all, filter, query]);

  const confirmDelete = (p: TravelPackage) =>
    Alert.alert(`Delete “${p.name}”?`, 'Travellers will no longer see it. Existing bookings are kept and you can restore it any time.', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          archive(p.id)
            .unwrap()
            .then(() => toast.show(`Deleted “${p.name}”`))
            .catch(e => toast.show(errorMessage(e), false)),
      },
    ]);

  const doRestore = (p: TravelPackage) =>
    restore(p.id)
      .unwrap()
      .then(() => {
        bumpImageRevision();
        toast.show(`Restored “${p.name}”`);
      })
      .catch(e => toast.show(errorMessage(e), false));

  const edit = (p: TravelPackage) => nav.navigate('AdminPackageEditor', {pkg: p});

  return (
    <View style={[styles.flex, {backgroundColor: theme.colors.background}]}>
      <AdminHeader title="Packages" subtitle={data ? `${counts.live} live · ${counts.archived} deleted` : 'Manage what travellers can book'} back>
        <View style={[styles.search, {backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: theme.radius.pill}]}>
          <Search size={18} color="#5b6b6e" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search name or location"
            placeholderTextColor="#7b8a8d"
            style={[theme.type.body, styles.searchInput, {color: '#0b2a2e'}]}
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Search packages"
          />
          {query ? (
            <PressableScale onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10}>
              <X size={18} color="#5b6b6e" />
            </PressableScale>
          ) : null}
        </View>
      </AdminHeader>

      <View style={styles.filters}>
        <Chip label={`All · ${counts.all}`} selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`Live · ${counts.live}`} selected={filter === 'live'} onPress={() => setFilter('live')} />
        <Chip label={`Deleted · ${counts.archived}`} selected={filter === 'archived'} onPress={() => setFilter('archived')} />
      </View>

      {isLoading ? (
        <LoadingState label="Loading packages" />
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={refetch} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={p => String(p.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.list, {paddingBottom: insets.bottom + 110}]}
          refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => {
            refetch();
          }} tintColor={theme.colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              title={query ? 'No matches' : filter === 'archived' ? 'Nothing deleted' : 'No packages yet'}
              message={query ? 'Try a different name or location.' : 'Add a package to show it to travellers.'}
              actionLabel={query ? 'Clear search' : undefined}
              onAction={query ? () => setQuery('') : undefined}
            />
          }
          renderItem={({item}) => (
            <PressableScale
              onPress={() => edit(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${formatINR(item.price)}. Tap to edit`}
              style={[styles.card, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg}]}>
              <View style={[styles.imageWrap, {borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg}]}>
                <RemoteImage uri={`/GetAwayGuru/admin/packages/${item.id}/image`} fallbackUri={item.imageUrl} style={styles.image} accessibilityLabel={item.name} />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.55)']} style={styles.scrim} pointerEvents="none" />
                <View style={styles.imageTop}>
                  <Pill label={CATEGORY_LABEL[item.category]} />
                  {!item.active ? <Pill label="Deleted" tone="bad" /> : <Pill label="Live" tone="good" />}
                </View>
                <View style={[styles.price, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill}]}>
                  <Text style={[theme.type.bodyStrong, {color: theme.colors.primary}]}>{formatINR(item.price)}</Text>
                </View>
              </View>
              <View style={[styles.info, !item.active && styles.dim]}>
                <Text style={theme.type.heading} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.locRow}>
                  <MapPin size={14} color={theme.colors.textSecondary} />
                  <Text style={theme.type.caption} numberOfLines={1}>
                    {item.location} · {REGION_LABEL[item.region]}
                  </Text>
                </View>
              </View>
              <View style={[styles.actions, {borderTopColor: theme.colors.border}]}>
                <PressableScale onPress={() => edit(item)} accessibilityRole="button" accessibilityLabel={`Edit ${item.name}`} style={[styles.action, {backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.md}]}>
                  <Pencil size={16} color={theme.colors.primary} />
                  <Text style={[theme.type.label, {color: theme.colors.primary}]}>Edit</Text>
                </PressableScale>
                {item.active ? (
                  <PressableScale
                    onPress={busy ? undefined : () => confirmDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.name}`}
                    style={[styles.action, {backgroundColor: theme.colors.errorSoft, borderRadius: theme.radius.md, opacity: busy ? 0.5 : 1}]}>
                    <Trash2 size={16} color={theme.colors.error} />
                    <Text style={[theme.type.label, {color: theme.colors.error}]}>Delete</Text>
                  </PressableScale>
                ) : (
                  <PressableScale
                    onPress={busy ? undefined : () => doRestore(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Restore ${item.name}`}
                    style={[styles.action, {backgroundColor: theme.colors.successSoft, borderRadius: theme.radius.md, opacity: busy ? 0.5 : 1}]}>
                    <RotateCcw size={16} color={theme.colors.success} />
                    <Text style={[theme.type.label, {color: theme.colors.success}]}>Restore</Text>
                  </PressableScale>
                )}
              </View>
            </PressableScale>
          )}
        />
      )}

      {toast.node}
      <PressableScale
        onPress={() => nav.navigate('AdminPackageEditor', undefined)}
        accessibilityRole="button"
        accessibilityLabel="Add package"
        style={[styles.fab, shadow, {bottom: insets.bottom + 18, backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill}]}>
        <Plus size={22} color={theme.colors.onPrimary} />
        <Text style={[theme.type.bodyStrong, {color: theme.colors.onPrimary}]}>Add package</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  search: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 46},
  searchInput: {flex: 1, paddingVertical: 0},
  filters: {flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4},
  list: {padding: 16, gap: 16},
  card: {},
  imageWrap: {height: 168, overflow: 'hidden'},
  image: {...StyleSheet.absoluteFill as object},
  scrim: {...StyleSheet.absoluteFill as object},
  imageTop: {position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between'},
  price: {position: 'absolute', left: 12, bottom: 12, paddingHorizontal: 12, paddingVertical: 5},
  info: {paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, gap: 4},
  dim: {opacity: 0.7},
  locRow: {flexDirection: 'row', alignItems: 'center', gap: 4},
  actions: {flexDirection: 'row', gap: 10, padding: 12, borderTopWidth: StyleSheet.hairlineWidth},
  action: {flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44},
  fab: {position: 'absolute', right: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, height: 54},
});
