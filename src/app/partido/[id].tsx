import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';
import { Card } from '@/components/card';

import { Crest } from '@/components/odi/crest';
import { formatMatchTime } from '@/components/odi/money';
import { PriceButton } from '@/components/odi/price-button';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { competitionFor } from '@/features/odi/seed';
import { useSlip } from '@/features/odi/hooks/use-slip';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Market } from '@/features/odi/types';

function MarketBlock({ market, eventID, eventLabel, competitionID, sport }: {
  market: Market;
  eventID: string;
  eventLabel: string;
  competitionID: string;
  sport: string;
}) {
  const { selectedKeys, toggle } = useSlip();
  return (
    <View className="gap-2">
      <Text className="text-xs font-semibold text-foreground">{market.name}</Text>
      <View className="flex-row flex-wrap gap-2">
        {market.outcomes.map((outcome) => {
          const key = `${eventID}-${market.id}-${outcome.id}`;
          return (
            <View key={outcome.id} className="w-[31%]">
              <PriceButton
                label={outcome.selection}
                price={outcome.price}
                available={outcome.available}
                selected={selectedKeys.includes(key)}
                onPress={() =>
                  toggle({
                    key,
                    matchID: eventID,
                    matchLabel: eventLabel,
                    competitionID,
                    marketName: market.name,
                    outcomeLabel: outcome.label,
                    selection: outcome.selection,
                    price: outcome.price,
                    sport: sport as never,
                  })
                }
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** A single match: the scoreboard, then every market it carries. */
export default function PartidoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = useOdiStore((s) => s.events.find((e) => e.id === id));
  const accent = useThemeColor('accent');
  const muted = useThemeColor('muted');

  if (!event) {
    return (
      <PushedScreen title="Partido" subtitle="No disponible">
        <Text className="text-sm text-muted">Este partido ya no está disponible.</Text>
      </PushedScreen>
    );
  }

  const competition = competitionFor(event.competitionID);
  const live = event.status === 'live';
  const label = `${event.home.name} vs ${event.away.name}`;

  return (
    <PushedScreen title={label} subtitle={`${competition.name} · ${live ? `En directo · ${event.clock}` : formatMatchTime(event.start)}`}>
      <Card>
        <View className="flex-row items-center justify-between">
          <View className="flex-1 items-center gap-1.5">
            <Crest text={event.home.short} size="lg" />
            <Text className="text-center text-sm font-semibold text-foreground" numberOfLines={2}>
              {event.home.name}
            </Text>
          </View>
          <View className="items-center gap-1 px-3">
            {event.score ? (
              <Text className="text-2xl font-bold tabular-nums text-foreground">
                {event.score[0]} – {event.score[1]}
              </Text>
            ) : (
              <Text className="text-base font-semibold text-muted">vs</Text>
            )}
            {live ? (
              <View className="rounded-full bg-danger px-2 py-0.5">
                <Text className="text-3xs font-bold uppercase text-white">LIVE</Text>
              </View>
            ) : null}
          </View>
          <View className="flex-1 items-center gap-1.5">
            <Crest text={event.away.short} size="lg" />
            <Text className="text-center text-sm font-semibold text-foreground" numberOfLines={2}>
              {event.away.name}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center justify-center gap-1 border-t border-border pt-2.5">
          <Ionicons name="shield-checkmark-outline" size={11} color={muted} />
          <Text className="text-3xs text-muted">Cuotas con margen real · mercado 1X2</Text>
        </View>
      </Card>

      {event.markets.map((market) => (
        <MarketBlock
          key={market.id}
          market={market}
          eventID={event.id}
          eventLabel={label}
          competitionID={event.competitionID}
          sport={event.sport}
        />
      ))}

      <View className="rounded-xl border border-border bg-surface-secondary p-3">
        <Text className="text-3xs leading-4" style={{ color: accent }}>
          Toca cualquier cuota para añadirla al cupón. Si eliges otra selección del mismo partido, sustituye a la
          anterior: no se combinan dos mercados del mismo evento.
        </Text>
      </View>
    </PushedScreen>
  );
}
