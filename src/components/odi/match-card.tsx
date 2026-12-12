import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Crest } from '@/components/odi/crest';
import { PriceButton } from '@/components/odi/price-button';
import { formatMatchTime } from '@/components/odi/money';
import { competitionFor } from '@/features/odi/seed';
import type { MatchEvent, Selection } from '@/features/odi/types';
import { cn } from '@/lib/cn';

type MatchCardProps = {
  event: MatchEvent;
  onPress: () => void;
  onSelectPrice: (selection: Selection) => void;
  selectedKeys: string[];
  /** "live" shows clock + LIVE badge, "upcoming" shows kickoff time. */
  variant: 'live' | 'upcoming';
};

function StatusBadge({ live }: { live: boolean }) {
  if (!live) return null;
  return (
    <View className="rounded-full bg-success px-2 py-0.5">
      <Text className="text-3xs font-bold uppercase tracking-wide text-white">LIVE</Text>
    </View>
  );
}

/**
 * A match card: competition line, the two sides with their scores (live) or the kickoff
 * (upcoming), then the prices. Live cards carry the clock and the stats button at the
 * right, exactly as the En directo screen does; upcoming cards keep the compact 1/X/2 strip
 * from Deportes.
 */
export function MatchCard({ event, onPress, onSelectPrice, selectedKeys, variant }: MatchCardProps) {
  const accent = useThemeColor('accent');
  const muted = useThemeColor('muted');
  const foreground = useThemeColor('foreground');
  const competition = competitionFor(event.competitionID);
  const primary = event.markets[0];
  const live = event.status === 'live';

  return (
    <View className="gap-2.5 rounded-xl border border-border bg-surface p-3">
      <View className="flex-row items-center gap-2">
        <Crest text={competition.short} size="xs" />
        <Text className="flex-1 text-2xs text-muted" numberOfLines={1}>
          {competition.name}
        </Text>
        <Text
          className="text-2xs font-semibold tabular-nums"
          style={{ color: live && event.sport === 'football' ? accent : muted }}>
          {live ? event.clock : formatMatchTime(event.start)}
        </Text>
        {variant === 'live' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Estadísticas del partido"
            onPress={onPress}
            className="h-6 w-6 items-center justify-center rounded-md bg-surface-tertiary">
            <Ionicons name="stats-chart" size={12} color={accent} />
          </Pressable>
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={onPress} className="gap-1.5">
        <View className="flex-row items-center gap-2">
          <Crest text={event.home.short} size="sm" />
          <Text className="flex-1 text-sm font-semibold text-foreground" numberOfLines={1}>
            {event.home.name}
          </Text>
          {event.score ? (
            <Text className="text-base font-bold tabular-nums text-foreground">{event.score[0]}</Text>
          ) : null}
        </View>
        <View className="flex-row items-center gap-2">
          <Crest text={event.away.short} size="sm" />
          <Text className="flex-1 text-sm font-semibold text-foreground" numberOfLines={1}>
            {event.away.name}
          </Text>
          {event.score ? (
            <Text className="text-base font-bold tabular-nums text-foreground">{event.score[1]}</Text>
          ) : null}
        </View>
      </Pressable>

      <View className="flex-row items-center gap-2">
        {primary.outcomes.map((outcome) => {
          const key = `${event.id}-${primary.id}-${outcome.id}`;
          const selectionText = outcome.id === '1' ? event.home.name : outcome.id === '2' ? event.away.name : outcome.selection;
          return (
            <PriceButton
              key={outcome.id}
              label={outcome.label}
              price={outcome.price}
              available={outcome.available}
              selected={selectedKeys.includes(key)}
              onPress={() =>
                onSelectPrice({
                  key,
                  matchID: event.id,
                  matchLabel: `${event.home.name} vs ${event.away.name}`,
                  competitionID: event.competitionID,
                  marketName: primary.name,
                  outcomeLabel: outcome.label,
                  selection: selectionText,
                  price: outcome.price,
                  sport: event.sport,
                })
              }
            />
          );
        })}
        {live ? (
          <View className="items-end justify-center">
            <StatusBadge live />
          </View>
        ) : null}
      </View>

      {live ? (
        <View className="flex-row gap-2 border-t border-border pt-2">
          {event.markets.slice(1).flatMap((market) =>
            market.outcomes.slice(0, 2).map((outcome) => {
              const key = `${event.id}-${market.id}-${outcome.id}`;
              return (
                <PriceButton
                  key={key}
                  size="tile"
                  label={outcome.label}
                  price={outcome.price}
                  available={outcome.available}
                  selected={selectedKeys.includes(key)}
                  onPress={() =>
                    onSelectPrice({
                      key,
                      matchID: event.id,
                      matchLabel: `${event.home.name} vs ${event.away.name}`,
                      competitionID: event.competitionID,
                      marketName: market.name,
                      outcomeLabel: outcome.label,
                      selection: outcome.selection,
                      price: outcome.price,
                      sport: event.sport,
                    })
                  }
                />
              );
            }),
          )}
        </View>
      ) : null}

      {!live && event.status === 'finished' ? (
        <View className="flex-row items-center gap-1.5 border-t border-border pt-2">
          <Ionicons name="flag" size={11} color={muted} />
          <Text className="text-2xs text-muted">Partido finalizado · {event.clock}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** A section header with an optional coloured dot, count line and "See all" action. */
export function SectionHeader({
  title,
  subtitle,
  dot,
  onSeeAll,
  icon,
}: {
  title: string;
  subtitle?: string;
  dot?: 'live';
  onSeeAll?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const accent = useThemeColor('accent');
  const danger = useThemeColor('danger');
  return (
    <View className="flex-row items-end justify-between gap-3">
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          {dot === 'live' ? <View className="h-2 w-2 rounded-full" style={{ backgroundColor: danger }} /> : null}
          {icon ? <Ionicons name={icon} size={17} color={accent} /> : null}
          <Text className={cn('text-lg font-bold text-foreground')}>{title}</Text>
        </View>
        {subtitle ? <Text className="text-2xs text-muted">{subtitle}</Text> : null}
      </View>
      {onSeeAll ? (
        <Pressable accessibilityRole="button" onPress={onSeeAll} className="flex-row items-center gap-1 py-1">
          <Text className="text-xs font-semibold" style={{ color: accent }}>
            Ver todo
          </Text>
          <Ionicons name="arrow-forward" size={13} color={accent} />
        </Pressable>
      ) : null}
    </View>
  );
}
