import { useState } from 'react';
import { Text, View } from 'react-native';
import { Card } from '@/components/card';

import { AppHeader, SearchField } from '@/components/odi/app-header';
import { CompetitionTiles } from '@/components/odi/competition-tiles';
import { FilterChips, type FilterChip } from '@/components/odi/filter-chips';
import { HeroBanner } from '@/components/odi/hero-banner';
import { MatchCard, SectionHeader } from '@/components/odi/match-card';
import { SportsRail } from '@/components/odi/sports-rail';
import { TabScreen } from '@/components/odi/tab-screen';
import { matchesToday } from '@/components/odi/money';
import { useSlip } from '@/features/odi/hooks/use-slip';
import { selectUpcomingMatches, useOdiStore } from '@/features/odi/store/odi-store';
import type { MatchEvent, SportID } from '@/features/odi/types';
import lionSports from '@/assets/images/brand/lion-sports.png';
import { useNav } from '@/lib/nav';

const FILTERS: FilterChip[] = [
  { id: 'all', label: 'Todos' },
  { id: 'live', label: 'En directo', dot: 'live' },
  { id: 'today', label: 'Hoy' },
  { id: 'tomorrow', label: 'Mañana' },
  { id: 'top', label: 'Ligas top', icon: 'flame-outline' },
];

const TOP_LEAGUES = ['ucl', 'epl', 'laliga', 'nba', 'euroleague'];

const isToday = (event: MatchEvent) => new Date(event.start).toDateString() === new Date().toDateString();

const isTomorrow = (event: MatchEvent) =>
  new Date(event.start).toDateString() === new Date(Date.now() + 24 * 60 * 60 * 1000).toDateString();

function applyFilter(events: MatchEvent[], filter: string): MatchEvent[] {
  if (filter === 'live') return events.filter((e) => e.status === 'live');
  if (filter === 'today') return events.filter(isToday);
  if (filter === 'tomorrow') return events.filter(isTomorrow);
  if (filter === 'top') return events.filter((e) => TOP_LEAGUES.includes(e.competitionID));
  return events;
}

/** Deportes: everything on offer, filtered by sport and by when it happens. */
export default function DeportesScreen() {
  const nav = useNav();
  const events = useOdiStore((s) => s.events);
  const { selectedKeys, toggle } = useSlip();
  const [sport, setSport] = useState<SportID>('football');
  const [filter, setFilter] = useState('all');

  const pool = events.filter((e) => e.sport === sport && e.status !== 'finished');
  const shown = applyFilter(pool, filter);
  const todayCount = matchesToday(events.filter((e) => e.status !== 'finished'));

  return (
    <TabScreen>
      <AppHeader />
      <SearchField onPress={() => nav.push('/buscar')} />

      <HeroBanner
        eyebrow="Explora deportes"
        eyebrowSymbol="compass"
        title="Más deportes. Más acción."
        body="Del fútbol al tenis, encuentra tu próxima apuesta."
        action="Todos los deportes"
        onPress={() => nav.push('/buscar')}
        art={lionSports}
      />

      <SportsRail value={sport} onChange={setSport} onMore={() => nav.push('/buscar')} />

      <View className="gap-3">
        <SectionHeader title="Ligas populares" onSeeAll={() => nav.push('/deportes')} />
        <CompetitionTiles events={events} onPress={(id) => nav.push(`/liga/${id}`)} />
      </View>

      <View className="gap-3">
        <SectionHeader
          title="Partidos"
          subtitle={todayCount === 1 ? '1 partido hoy' : `${todayCount} partidos hoy`}
          onSeeAll={() => nav.push('/directo')}
        />
        <FilterChips chips={FILTERS} value={filter} onChange={setFilter} onExtra={() => nav.push('/buscar')} />
        {shown.length === 0 ? (
          <Card>
            <Text className="text-sm font-semibold text-foreground">Sin partidos con este filtro</Text>
            <Text className="text-xs leading-4 text-muted">
              No hay eventos que cumplan la selección ahora mismo. Prueba otro filtro o revisa En directo.
            </Text>
          </Card>
        ) : (
          <View className="gap-3">
            {shown.map((event) => (
              <MatchCard
                key={event.id}
                event={event}
                variant={event.status === 'live' ? 'live' : 'upcoming'}
                selectedKeys={selectedKeys}
                onSelectPrice={toggle}
                onPress={() => nav.push(`/partido/${event.id}`)}
              />
            ))}
          </View>
        )}
      </View>
    </TabScreen>
  );
}
