import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTheme} from '../../../theme/useTheme';
import {discountPercent, formatINR, validStrikePrice} from '../../utils/format';

export function PriceTag({price, originalPrice, suffix, size = 'md', prefix}: {price: number; originalPrice?: number | null; suffix?: string; size?: 'sm' | 'md' | 'lg'; prefix?: string}) {
  const theme = useTheme();
  const strike = validStrikePrice(price, originalPrice);
  const fontSize = {sm: 15, md: 18, lg: 24}[size];
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${prefix ?? ''} ${formatINR(price)}${suffix ? ` ${suffix}` : ''}${strike ? `, was ${formatINR(strike)}` : ''}`}>
      {prefix ? <Text style={[theme.type.caption, styles.mr]}>{prefix}</Text> : null}
      <Text style={[theme.type.title, {fontSize}]}>{formatINR(price)}</Text>
      {suffix ? <Text style={[theme.type.caption, styles.ml]}>{suffix}</Text> : null}
      {strike ? (
        <>
          <Text style={[theme.type.caption, styles.strike]}>{formatINR(strike)}</Text>
          <View style={[styles.badge, {backgroundColor: theme.colors.successSoft, borderRadius: theme.radius.sm}]}>
            <Text style={[theme.type.caption, {color: theme.colors.success, fontWeight: '800'}]}>{discountPercent(price, strike)}% off</Text>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 2},
  mr: {marginRight: 4},
  ml: {marginLeft: 2},
  strike: {textDecorationLine: 'line-through', marginLeft: 8},
  badge: {paddingHorizontal: 6, paddingVertical: 2, marginLeft: 6},
});
