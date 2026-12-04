import {useCallback} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {SectionCta} from '../../remoteConfig';
import type {ExploreParams, RootStackParamList} from '../../../navigation/navigation.types';
import {useAppSelector} from '../../../store/hooks';
import {visibleTabs} from '../../remoteConfig';
import {useFlags} from '../../../theme/useTheme';

/**
 * Maps allowlisted CTA actions to navigation. Backend never supplies routes or code,
 * only an action id and optional target id. Actions for disabled features are no-ops.
 */
export function useNavigateActions() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const flags = useFlags();
  const config = useAppSelector(s => s.config.config);
  const exploreVisible = visibleTabs(config).some(t => t.screen === 'explore');

  const openExplore = useCallback(
    (params: ExploreParams) => {
      if (!exploreVisible) return;
      nav.navigate('Tabs', {screen: 'explore', params: {...params, nonce: Date.now()}});
    },
    [nav, exploreVisible],
  );

  const runCta = useCallback(
    (cta: Pick<SectionCta, 'action' | 'targetId'>) => {
      const id = Number(cta.targetId);
      switch (cta.action) {
        case 'open_explore':
          return openExplore({});
        case 'open_packages':
          return flags.packages && openExplore({});
        case 'open_stays':
          return; // stays need backend stay inventory (flag is off until then)
        case 'open_offers':
          return flags.offers && nav.navigate('Offers');
        case 'open_destination':
          return cta.targetId && openExplore({location: cta.targetId});
        case 'open_package':
          return flags.packages && Number.isFinite(id) && nav.navigate('PackageDetail', {id});
        case 'open_stay':
          return;
      }
    },
    [flags, nav, openExplore],
  );

  return {runCta, openExplore, nav};
}
