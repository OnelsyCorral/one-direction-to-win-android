import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { SPORTS } from '@/features/odi/seed';
import type { SportID } from '@/features/odi/types';
import { cn } from '@/lib/cn';

type SportsRailProps = {
  /** null → "More" is not a filter; it opens the full sports list. */
  value: SportID | null;
  onChange: (sport: SportID) => void;
  onMore: () => void;
};

const ICONS: Record<SportID, { set: 'ion' | 'mc'; name: string }> = {
  football: { set: 'ion', name: 'football' },
  basketball: { set: 'ion', name: 'basketball' },
  tennis: { set: 'ion', name: 'tennisball' },
  hockey: { set: 'mc', name: 'hockey-puck' },
  esports: { set: 'ion', name: 'game-controller' },
};

/**
 * The horizontal sport tiles under the hero (football, basketball, tennis, ice hockey,
 * eSports, More). The selected tile carries a blue border and glow, matching the reference:
 * it is the app's one filter that is always visible, so switching sport is one tap.
 */
export function SportsRail({ value, onChange, onMore }: SportsRailProps) {
  const accent = useThemeColor('accent');
  const muted = useThemeColor('muted');
  const foreground = useThemeColor('foreground');

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2.5 px-0.5 py-1"
      accessibilityLabel="Deportes">
      {SPORTS.map((sport) => {
        const selected = value === sport.id;
        const icon = ICONS[sport.id];
        const color = selected ? foreground : muted;
        return (
          <Pressable
            key={sport.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(sport.id)}
            className={cn(
              'h-16 w-16 items-center justify-center gap-1.5 rounded-xl border bg-surface',
              selected ? 'border-accent' : 'border-border',
            )}>
            {icon.set === 'ion' ? (
              <Ionicons name={icon.name as 'football'} size={22} color={selected ? accent : color} />
            ) : (
              <MaterialCommunityIcons name={icon.name as 'hockey-puck'} size={22} color={selected ? accent : color} />
            )}
            <Text
              className={cn('text-2xs font-medium', selected ? 'text-foreground' : 'text-muted')}
              numberOfLines={1}>
              {sport.label}
            </Text>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        onPress={onMore}
        className="h-16 w-16 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface">
        <Ionicons name="ellipsis-horizontal" size={22} color={muted} />
        <Text className="text-2xs font-medium text-muted">Más</Text>
      </Pressable>
    </ScrollView>
  );
}
