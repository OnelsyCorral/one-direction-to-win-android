import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import type { Expert } from '@/features/odi/types';

function initials(name: string): string {
  return name.replace(/[^A-Za-zÀ-ÿ]/g, '').slice(0, 2).toUpperCase();
}

/** One expert: monogram avatar, name and track record, and a Follow pill that persists. */
export function ExpertCard({
  expert,
  following,
  onToggleFollow,
}: {
  expert: Expert;
  following: boolean;
  onToggleFollow: () => void;
}) {
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const success = useThemeColor('success');

  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-border bg-surface-secondary p-3">
      <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: accent }}>
        <Text className="text-xs font-bold" style={{ color: white }}>
          {initials(expert.name)}
        </Text>
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-1">
          <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
            {expert.name}
          </Text>
          <Ionicons name="checkmark-circle" size={12} color={accent} />
        </View>
        <View className="flex-row items-center gap-3">
          <Text className="text-3xs text-muted">
            <Text className="text-xs font-bold" style={{ color: success }}>
              {expert.winRate}%
            </Text>{' '}
            acierto
          </Text>
          <Text className="text-3xs text-muted">{expert.picks} picks</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: following }}
        accessibilityLabel={following ? `Dejar de seguir a ${expert.name}` : `Seguir a ${expert.name}`}
        onPress={onToggleFollow}
        style={following ? { borderColor: accent } : undefined}
        className="rounded-full border border-border px-3 py-1.5">
        <Text className={following ? 'text-3xs font-bold text-accent' : 'text-3xs font-bold text-muted'}>
          {following ? 'Siguiendo' : 'Seguir'}
        </Text>
      </Pressable>
    </View>
  );
}
