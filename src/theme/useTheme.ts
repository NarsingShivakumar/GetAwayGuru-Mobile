import {useMemo} from 'react';
import {useAppSelector} from '../store/hooks';
import {buildTheme, type AppTheme} from './buildTheme';

export type {AppTheme};

export function useTheme(): AppTheme {
  const tokens = useAppSelector(s => s.config.config.theme);
  return useMemo(() => buildTheme(tokens), [tokens]);
}

export const useFlags = () => useAppSelector(s => s.config.config.flags);
export const useTitles = () => useAppSelector(s => s.config.config.titles);
