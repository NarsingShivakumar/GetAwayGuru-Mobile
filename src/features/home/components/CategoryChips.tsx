import React from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import type {HomeSection, SectionItem} from '../../remoteConfig';
import {ConfigIcon} from '../../../shared/components/ui/Icon';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {SectionHeader} from '../../../shared/components/layout/SectionHeader';
import {useFlags, useTheme} from '../../../theme/useTheme';
import {withAlpha} from '../../../shared/utils/color';
import {onColoredBackground} from './SectionShell';
import {useNavigateActions} from '../hooks/useCtaHandler';
import {parseChipQuery} from '../../catalog';

/** Zepto-style colourful category tiles; colours derive from the active theme. */
export function CategoryChips({section}: {section: HomeSection}) {
  const theme = useTheme();
  const flags = useFlags();
  const {openExplore} = useNavigateActions();
  const light = onColoredBackground(section);
  const tints = [theme.colors.primary, theme.colors.accent, theme.colors.secondary, theme.colors.success, theme.colors.error];
  const items = section.items.filter(i => (i.query === 'stays' ? flags.stays : true));
  if (!items.length) return null;

  // "category:luxury" / "location:Goa" / free text → Explore filters understood by the backend.
  const onPress = (item: SectionItem) => openExplore(parseChipQuery(item.query ?? item.label ?? item.id));

  return (
    <View>
      {section.title ? <SectionHeader title={section.title} subtitle={section.subtitle} light={light} /> : null}
      <FlatList
        horizontal
        data={items}
        keyExtractor={i => i.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({item, index}) => {
          const tint = tints[index % tints.length];
          return (
            <PressableScale
              onPress={() => onPress(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.label ?? item.title} trips`}
              style={styles.item}>
              <View style={[styles.tile, {backgroundColor: withAlpha(tint, theme.isDark ? 0.28 : 0.14), borderRadius: theme.radius.lg}]}>
                <ConfigIcon name={item.icon} size={28} color={tint} />
              </View>
              <Text style={[theme.type.label, styles.label, light && {color: '#FFFFFF'}]} numberOfLines={1}>
                {item.label ?? item.title}
              </Text>
            </PressableScale>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {paddingHorizontal: 16, gap: 14},
  item: {alignItems: 'center', width: 74},
  tile: {width: 68, height: 68, alignItems: 'center', justifyContent: 'center'},
  label: {marginTop: 8, textAlign: 'center'},
});
