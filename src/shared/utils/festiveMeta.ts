import type {Motif} from '../../features/remoteConfig/types/config.types';

/** Motifs that deserve a one-time full-screen celebration when their theme goes live. */
export const CELEBRATION_MOTIFS: Motif[] = ['fireworks', 'snowfall', 'confetti', 'colours', 'sparkles', 'diya'];

/** Festive palettes derived from the theme so each campaign looks distinct. */
export function festivePalette(motif: Motif, c: {primary: string; secondary: string; accent: string}): string[] {
  switch (motif) {
    case 'fireworks':
      return [c.accent, '#FFD166', '#FF6B6B', '#7CF5FF', '#FFFFFF', c.secondary];
    case 'colours':
      return ['#FF3EA5', '#7B2FF7', '#FFB400', '#00C2A8', '#FF6B00', '#2F80ED'];
    case 'confetti':
      return [c.primary, c.secondary, c.accent, '#FFD166', '#4ADE80', '#60A5FA'];
    case 'diya':
      return [c.primary, '#B45309', c.secondary];
    default:
      return [c.accent, c.secondary, '#FFFFFF'];
  }
}
