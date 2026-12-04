import React from 'react';
import {
  Calendar, Circle, Compass, Gift, Heart, Home, Hotel, Landmark, Luggage, MapPin, Mountain, Plane,
  Search, Snowflake, Sparkles, Star, Sun, Tag, Tent, Ticket, TreePalm, User, Users, Waves,
  type LucideIcon,
} from 'lucide-react-native';
import {FALLBACK_ICON, isIconName, type IconName} from '../../../features/remoteConfig/utils/validateConfig';

/** Allowlisted icon names from the backend → bundled vector icons. */
const ICONS: Record<IconName, LucideIcon> = {
  home: Home, compass: Compass, heart: Heart, luggage: Luggage, user: User, search: Search,
  palmtree: TreePalm, mountain: Mountain, users: Users, tent: Tent, calendar: Calendar, hotel: Hotel,
  plane: Plane, sparkles: Sparkles, tag: Tag, gift: Gift, 'map-pin': MapPin, star: Star, sun: Sun,
  snowflake: Snowflake, waves: Waves, landmark: Landmark, ticket: Ticket, circle: Circle,
};

export function ConfigIcon({name, size = 20, color, strokeWidth = 2}: {name?: string; size?: number; color: string; strokeWidth?: number}) {
  const Cmp = ICONS[isIconName(name) ? name : FALLBACK_ICON];
  return <Cmp size={size} color={color} strokeWidth={strokeWidth} />;
}
