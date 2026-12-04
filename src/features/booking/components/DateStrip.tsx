import React, {useMemo} from 'react';
import {FlatList, StyleSheet, Text} from 'react-native';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {useTheme} from '../../../theme/useTheme';
import {addDays, dayParts, todayIso} from '../../../shared/utils/dates';

/** Horizontal calendar strip — no native date-picker dependency. */
export function DateStrip({value, onChange, minDate, days = 90, rangeEnd}: {value?: string; onChange: (iso: string) => void; minDate?: string; days?: number; rangeEnd?: string}) {
  const theme = useTheme();
  const start = minDate ?? addDays(todayIso(), 1);
  const dates = useMemo(() => Array.from({length: days}, (_, i) => addDays(start, i)), [start, days]);
  return (
    <FlatList
      horizontal
      data={dates}
      keyExtractor={d => d}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      initialNumToRender={8}
      renderItem={({item}) => {
        const p = dayParts(item);
        const selected = item === value;
        const inRange = !!(value && rangeEnd && item > value && item <= rangeEnd);
        return (
          <PressableScale
            onPress={() => onChange(item)}
            accessibilityRole="button"
            accessibilityLabel={`${p.weekday} ${p.day} ${p.month}`}
            accessibilityState={{selected}}
            style={[
              styles.cell,
              {
                borderRadius: theme.radius.md,
                backgroundColor: selected ? theme.colors.primary : inRange ? theme.colors.primarySoft : theme.colors.surface,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
              },
            ]}>
            <Text style={[theme.type.caption, selected && {color: theme.colors.onPrimary}]}>{p.weekday}</Text>
            <Text style={[theme.type.heading, selected && {color: theme.colors.onPrimary}]}>{p.day}</Text>
            <Text style={[theme.type.caption, selected && {color: theme.colors.onPrimary}]}>{p.month}</Text>
          </PressableScale>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {gap: 8, paddingHorizontal: 16},
  cell: {width: 62, paddingVertical: 10, alignItems: 'center', borderWidth: 1},
});
