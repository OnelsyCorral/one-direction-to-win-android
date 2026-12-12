import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { MatchCard } from '@/components/odi/match-card';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { competitionFor } from '@/features/odi/seed';
import { useSlip } from '@/features/odi/hooks/use-slip';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { useNav } from '@/lib/nav';

/** One competition's fixtures, live first. */
export default function LigaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const nav = useNav();
  const events = useOdiStore((s) => s.events);
  const { selectedKeys, toggle } = useSlip();
  const competition = competitionFor(id);

  const fixtures = events
    .filter((e) => e.competitionID === id)
    .sort((a, b) => {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (b.status === 'live' && a.status !== 'live') return 1;
      return a.start.localeCompare(b.start);
    });

  return (
    <PushedScreen
      title={competition?.name ?? 'Competición'}
      subtitle={`${fixtures.length} ${fixtures.length === 1 ? 'partido' : 'partidos'}`}>
      {fixtures.length === 0 ? (
        <Text className="text-sm text-muted">
          No hay partidos publicados para esta competición. Aparecerán aquí cuando el proveedor los publique.
        </Text>
      ) : null}
      {fixtures.map((event) => (
        <MatchCard
          key={event.id}
          event={event}
          variant={event.status === 'live' ? 'live' : 'upcoming'}
          selectedKeys={selectedKeys}
          onSelectPrice={toggle}
          onPress={() => nav.push(`/partido/${event.id}`)}
        />
      ))}
    </PushedScreen>
  );
}
