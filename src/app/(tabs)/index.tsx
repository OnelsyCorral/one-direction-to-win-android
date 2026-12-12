import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppHeader, SearchField } from '@/components/odi/app-header';
import { CompetitionTiles } from '@/components/odi/competition-tiles';
import { HeroBanner } from '@/components/odi/hero-banner';
import { MatchCard, SectionHeader } from '@/components/odi/match-card';
import { SportsRail } from '@/components/odi/sports-rail';
import { TabScreen } from '@/components/odi/tab-screen';
import { matchesToday } from '@/components/odi/money';
import { useSlip } from '@/features/odi/hooks/use-slip';
import { selectLiveMatches, selectUpcomingMatches, useOdiStore } from '@/features/odi/store/odi-store';
import type { SportID } from '@/features/odi/types';
import lion from '@/assets/images/brand/lion.png';
import { useNav } from '@/lib/nav';

/** Inicio: the day's shape at a glance — hero, sports rail, leagues, live, then upcoming. */
export default function InicioScreen() {
  const nav = useNav();
  const events = useOdiStore((s) => s.events);
  const { selectedKeys, toggle } = useSlip();
  const [sport, setSport] = useState<SportID>('football');

  const live = selectLiveMatches(events);
  const upcoming = selectUpcomingMatches(events);
  const liveToday = live.length;
  const upcomingToday = matchesToday(upcoming);

  return (
    <TabScreen>
      <AppHeader />
      <SearchField onPress={() => nav.push('/buscar')} />

      <HeroBanner
        eyebrow="Tareas de hoy"
        eyebrowSymbol="flag"
        title={liveToday === 1 ? '1 partido en directo por analizar' : `${liveToday} partidos en directo por analizar`}
        body="Completa tus predicciones y gana recompensas."
        action="Ver partidos"
        onPress={() => nav.push('/directo')}
        art={lion}
      />

      <SportsRail value={sport} onChange={setSport} onMore={() => nav.push('/deportes')} />

      <View className="gap-3">
        <SectionHeader
          title="Competiciones destacadas"
          onSeeAll={() => nav.push('/deportes')}
        />
        <CompetitionTiles events={events} onPress={(id) => nav.push(`/liga/${id}`)} />
      </View>

      <View className="gap-3">
        <SectionHeader
          title="En directo"
          dot="live"
          subtitle={live.length === 1 ? '1 partido ahora' : `${live.length} partidos ahora`}
          onSeeAll={() => nav.push('/directo')}
        />
        {live.length === 0 ? (
          <Text className="text-sm text-muted">No hay partidos en directo en este momento.</Text>
        ) : (
          <View className="gap-3">
            {live.map((event) => (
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
          title="Próximos"
          subtitle={upcomingToday === 1 ? '1 partido hoy' : `${upcomingToday} partidos hoy`}
          onSeeAll={() => nav.push('/deportes')}
        />
        <View className="gap-3">
          {upcoming
            .filter((event) => event.sport === sport)
            .slice(0, 4)
            .map((event) => (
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
