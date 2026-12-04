import React from 'react';
import {StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import type {HomeSection} from '../../remoteConfig';
import {useDestinationsQuery} from '../../catalog';
import {errorMessage} from '../../../api/apiError';
import {PressableScale} from '../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../shared/components/media/RemoteImage';
import {SectionHeader} from '../../../shared/components/layout/SectionHeader';
import {Skeleton} from '../../../shared/components/ui/Skeleton';
import {ErrorState} from '../../../shared/components/feedback/StateViews';
import {useTheme} from '../../../theme/useTheme';
import {formatINR} from '../../../shared/utils/format';
import {onColoredBackground} from './SectionShell';
import {useNavigateActions} from '../hooks/useCtaHandler';

type Tile = {location: string; name: string; subtitle?: string; imageUrl?: string; price?: number};

/** Photo-led destination tiles from GET /GetAwayGuru/destinations (or pinned items from config). */
export function DestinationGrid({section}: {section: HomeSection}) {
  const theme = useTheme();
  const {width} = useWindowDimensions();
  const {openExplore, runCta} = useNavigateActions();
  const fromConfig = section.items.length > 0;
  const {data, isLoading, isError, error, refetch} = useDestinationsQuery(undefined, {skip: fromConfig});
  const light = onColoredBackground(section);

  const tiles: Tile[] = fromConfig
    ? section.items.map(i => ({location: i.targetId ?? i.title ?? i.id, name: i.title ?? i.label ?? '', subtitle: i.subtitle, imageUrl: i.imageUrl, price: i.price}))
    : (data ?? []).slice(0, 6).map(d => ({location: d.title, name: d.title, subtitle: d.region === 'INTERNATIONAL' ? 'International' : 'India', imageUrl: d.imageUrl}));

  const gap = 12;
  const tileW = (width - 32 - gap) / 2;
  if (!isLoading && !isError && !tiles.length) return null;

  return (
    <View>
      <SectionHeader
        title={section.title}
        subtitle={section.subtitle}
        light={light}
        ctaLabel={section.cta?.label}
        onCta={section.cta ? () => runCta(section.cta!) : undefined}
      />
      {isLoading ? (
        <View style={[styles.grid, {gap}]}>
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} width={tileW} height={i % 3 === 0 ? 220 : 170} radius={theme.radius.lg} />
          ))}
        </View>
      ) : isError ? (
        <ErrorState compact message={errorMessage(error)} onRetry={refetch} />
      ) : (
        <View style={[styles.grid, {gap}]}>
          {tiles.map((t, i) => (
            <PressableScale
              key={t.location}
              onPress={() => openExplore({location: t.location})}
              accessibilityRole="button"
              accessibilityLabel={`${t.name}${t.price ? `, from ${formatINR(t.price)}` : ''}`}
              style={{width: tileW, height: i % 3 === 0 ? 220 : 170, borderRadius: theme.radius.lg, overflow: 'hidden'}}>
              <RemoteImage uri={t.imageUrl} style={StyleSheet.absoluteFill} accessibilityLabel={t.name} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={StyleSheet.absoluteFill} />
              <View style={styles.tileText}>
                <Text style={[theme.type.heading, styles.white]} numberOfLines={1}>
                  {t.name}
                </Text>
                {t.price ? (
                  <Text style={[theme.type.caption, styles.whiteSoft]}>from {formatINR(t.price)}</Text>
                ) : t.subtitle ? (
                  <Text style={[theme.type.caption, styles.whiteSoft]}>{t.subtitle}</Text>
                ) : null}
              </View>
            </PressableScale>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16},
  tileText: {position: 'absolute', left: 12, right: 12, bottom: 12},
  white: {color: '#FFFFFF'},
  whiteSoft: {color: 'rgba(255,255,255,0.88)', fontWeight: '600'},
});
