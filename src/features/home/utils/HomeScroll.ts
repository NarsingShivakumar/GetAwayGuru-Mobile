import {createContext, useContext} from 'react';
import type {SharedValue} from 'react-native-reanimated';

export const HomeScrollContext = createContext<SharedValue<number> | null>(null);
export const useHomeScroll = () => useContext(HomeScrollContext);
