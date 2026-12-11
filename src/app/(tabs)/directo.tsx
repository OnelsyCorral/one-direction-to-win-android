import { useState } from 'react';
import { Text, View } from 'react-native';
import { Card } from '@/components/card';

import { AppHeader, SearchField } from '@/components/odi/app-header';
import { HeroBanner } from '@/components/odi/hero-banner';
import { MatchCard, SectionHeader } from '@/components/odi/match-card';
import { SportsRail } from '@/components/odi/sports-rail';
import { TabScreen } from '@/components/odi/tab-screen';
import { Pressable } from '@/components/pressable';
import { matchesToday } from '@/components/odi/money';
import { useSlip } from '@/features/odi/hooks/use-slip';
import { selectLiveMatches, selectUpcomingMatches, useOdiStore } from '@/features/odi/store/odi-store';
import type { SportID } from '@/features/odi/types';
import lionLive from '@/assets/images/brand/lion-live.png';
import { useNav } from '@/lib/nav';

/** En directo: every live event with its clock and changing prices, then what starts next. */
export default function DirectoScreen() {
  const nav = useNav();
  const events = useOdiStore((s) => s.events);
  const { selectedKeys, toggle } = useSlip();
  const [sport, setSport] = useState<SportID>('football');

  const live = selectLiveMatches(events);
  const liveForSport = live.filter((e) => e.sport === sport);
  const upcoming = selectUpcomingMatches(events).slice(0, 5);

  return (
    <TabScreen>
      <AppHeader />
      <SearchField onPress={() => nav.push('/buscar')} />

      <HeroBanner
        eyebrow="En directo"
        eyebrowSymbol="radio"
        title="Siente el partido en tiempo real"
        body="Partidos en vivo, estadísticas y cuotas que cambian."
        action="Ir a partidos en directo"
        onPress={() => nav.push('/buscar')}
        art={lionLive}
      />

      <SportsRail value={sport} onChange={setSport} onMore={() => nav.push('/deportes')} />

      <View className="gap-3">
        <SectionHeader
          title="Ahora mismo"
          dot="live"
          subtitle={liveForSport.length === 1 ? '1 partido en directo' : `${liveForSport.length} partidos en directo`}
        />
        {liveForSport.length === 0 ? (
          <Card>
            <Text className="text-sm font-semibold text-foreground">
              No hay partidos en directo de este deporte
            </Text>
            <Text className="text-xs leading-4 text-muted">
              Cuando empiece el próximo, aparecerá aquí con su marcador y sus cuotas actualizadas.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSport('football')}
              className="self-start rounded-full border border-accent px-3.5 py-2">
              <Text className="text-xs font-semibold text-accent">Ver todo en directo</Text>
            </Pressable>
          </Card>
        ) : (
          <View className="gap-3">
            {liveForSport.map((event) => (
              <MatchCard
                key={event.id}
                event={event}
                variant="live"
                selectedKeys={selectedKeys}
                onSelectPrice={toggle}
                onPress={() => nav.push(`/partido/${event.id}`)}
              />
            ))}
          </View>
        )}
      </View>

      <View className="gap-3">
        <SectionHeader
          title="Próximos en vivo"
          subtitle={matchesToday(upcoming) === 1 ? '1 partido hoy' : `${matchesToday(upcoming)} partidos hoy`}
          onSeeAll={() => nav.push('/deportes')}
        />
        <View className="gap-3">
          {upcoming.map((event) => (
            <MatchCard
              key={event.id}
              event={event}
              variant="upcoming"
              selectedKeys={selectedKeys}
              onSelectPrice={toggle}
              onPress={() => nav.push(`/partido/${event.id}`)}
            />
          ))}
        </View>
      </View>
    </TabScreen>
  );
}
