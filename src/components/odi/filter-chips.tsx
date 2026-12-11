import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { cn } from '@/lib/cn';

export type FilterChip = { id: string; label: string; dot?: 'live'; icon?: keyof typeof Ionicons.glyphMap };

type FilterChipsProps = {
  chips: FilterChip[];
  value: string;
  onChange: (id: string) => void;
  /** Optional trailing action, e.g. "Filtros". */
  onExtra?: () => void;
};

/**
 * The horizontal filter row above a list of matches. It actually filters: the selected chip
 * is filled electric blue, and the screen reads from it, so a chip never looks active while
 * showing the same list.
 */
export function FilterChips({ chips, value, onChange, onExtra }: FilterChipsProps) {
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const danger = useThemeColor('danger');

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 py-0.5"
      accessibilityLabel="Filtros de partidos">
      {chips.map((chip) => {
        const selected = chip.id === value;
        return (
          <Pressable
            key={chip.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(chip.id)}
            style={selected ? { backgroundColor: accent } : undefined}
            className={cn(
              'flex-row items-center gap-1.5 rounded-full border px-3.5 py-2',
              selected ? 'border-accent' : 'border-border bg-surface',
            )}>
            {chip.dot === 'live' ? (
              <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: selected ? white : danger }} />
            ) : null}
            {chip.icon ? (
              <Ionicons name={chip.icon} size={13} color={selected ? white : muted} />
            ) : null}
            <Text className="text-xs font-semibold" style={{ color: selected ? white : muted }}>
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
      {onExtra ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más filtros"
          onPress={onExtra}
          className="flex-row items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2">
          <Ionicons name="options-outline" size={13} color={muted} />
          <Text className="text-xs font-semibold text-muted">Filtros</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
