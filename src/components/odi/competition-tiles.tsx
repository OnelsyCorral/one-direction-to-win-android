import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Crest } from '@/components/odi/crest';
import { matchesToday } from '@/components/odi/money';
import { COMPETITIONS } from '@/features/odi/seed';
import type { MatchEvent } from '@/features/odi/types';

const LEAGUE_LINE = (count: number) => (count === 1 ? '1 partido hoy' : `${count} partidos hoy`);

/**
 * The league strip: one tile per competition (crest, name, how many of its matches are
 * today). It is the fastest way into a league, so it appears on both Inicio and Deportes.
 * Counts come from the real event list — a league with nothing today says so instead of
 * pretending.
 */
export function CompetitionTiles({ events, onPress }: { events: MatchEvent[]; onPress: (competitionID: string) => void }) {
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');

  return (
    <View className="gap-2">
      {COMPETITIONS.slice(0, 4).map((competition) => {
        const count = matchesToday(events.filter((e) => e.competitionID === competition.id && e.status !== 'finished'));
        return (
          <Pressable
            key={competition.id}
            accessibilityRole="button"
            accessibilityLabel={`${competition.name}, ${LEAGUE_LINE(count)}`}
            onPress={() => onPress(competition.id)}
            className="flex-row items-center gap-3 rounded-xl border border-border bg-surface-secondary px-3 py-2.5">
            <Crest text={competition.short} size="sm" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
                {competition.name}
              </Text>
              <Text className="text-3xs text-muted" numberOfLines={1}>
                {LEAGUE_LINE(count)} · {competition.country}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={13} color={accent} />
          </Pressable>
        );
      })}
      <View className="flex-row items-center gap-1.5">
        <Ionicons name="shield-checkmark-outline" size={11} color={muted} />
        <Text className="text-3xs text-muted">Cuotas con margen real. Sin partidos inventados.</Text>
      </View>
    </View>
  );
}
