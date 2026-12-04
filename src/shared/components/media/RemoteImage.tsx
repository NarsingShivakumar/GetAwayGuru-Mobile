import React, {memo, useEffect, useState} from 'react';
import {Image, StyleSheet, View, type ImageStyle, type StyleProp} from 'react-native';
import {ImageOff} from 'lucide-react-native';
import {useAppSelector} from '../../../store/hooks';
import {resolveImageUrl} from '../../utils/imageUrl';
import {imageNeedsAuth} from '../../utils/imageAuth';
import {useImageRevision} from '../../hooks/useImageRevision';
import {useTheme} from '../../../theme/useTheme';

/**
 * Remote image on a skeleton background with a calm failure state.
 * - Sends the bearer token for protected (admin) image URLs.
 * - Re-downloads after an admin edit (revision query), since the URL is otherwise stable.
 * - The image is always rendered (never gated on onLoad), so it cannot stay invisible.
 */
export const RemoteImage = memo(function RemoteImageView({uri, fallbackUri, style, accessibilityLabel}: {uri?: string; fallbackUri?: string; style?: StyleProp<ImageStyle>; accessibilityLabel?: string}) {
  const theme = useTheme();
  const baseUrl = useAppSelector(s => s.settings.baseUrl);
  const token = useAppSelector(s => (s.auth.status === 'signedIn' ? s.auth.token : undefined));
  const revision = useImageRevision();
  // 0 = primary url, 1 = fallback url, 2 = both failed
  const [stage, setStage] = useState(0);
  const active = stage === 0 ? uri : fallbackUri;
  const failed = stage > 1 || (stage === 1 && !fallbackUri);
  const resolved = resolveImageUrl(active, baseUrl);
  const src = resolved && revision > 0 ? `${resolved}${resolved.includes('?') ? '&' : '?'}v=${revision}` : resolved;
  const headers = imageNeedsAuth(active) && token ? {Authorization: `Bearer ${token}`} : undefined;
  const flat = StyleSheet.flatten(style) ?? {};

  useEffect(() => {
    setStage(0);
  }, [uri, fallbackUri]);

  return (
    <View style={[{backgroundColor: theme.colors.skeleton, overflow: 'hidden'}, flat as object]}>
      {src && !failed ? (
        <Image
          source={{uri: src, headers}}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setStage(st => st + 1)}
          accessibilityLabel={accessibilityLabel}
          fadeDuration={200}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <ImageOff size={22} color={theme.colors.textSecondary} />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({center: {alignItems: 'center', justifyContent: 'center'}});
