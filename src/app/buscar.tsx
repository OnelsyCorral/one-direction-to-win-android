import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Card } from '@/components/card';
import { Crest } from '@/components/odi/crest';
import { SectionHeader } from '@/components/odi/match-card';
import { formatMatchTime } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { COMPETITIONS, SPORTS, competitionFor } from '@/features/odi/seed';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { useNav } from '@/lib/nav';

/** Search across teams, leagues and competitions — real filtering over the loaded events. */
export default function BuscarScreen() {
  const nav = useNav();
  const events = useOdiStore((s) => s.events);
  const muted = useThemeColor('muted');
  const [query, setQuery] = useState('');

  const term = query.trim().toLowerCase();
  const matches = term
    ? events.filter((event) => {
        const competition = competitionFor(event.competitionID);
        return (
          event.home.name.toLowerCase().includes(term) ||
          event.away.name.toLowerCase().includes(term) ||
          competition.name.toLowerCase().includes(term)
        );
      })
    : [];

  const leagues = term
    ? COMPETITIONS.filter((competition) => competition.name.toLowerCase().includes(term))
    : COMPETITIONS;

  return (
    <PushedScreen title="Buscar" subtitle="Equipos, ligas y competiciones">
      <View className="flex-row items-center gap-2.5 rounded-xl border border-border bg-surface-secondary px-3.5">
        <Ionicons name="search" size={17} color={muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
          accessibilityLabel="Buscar equipos, ligas o competiciones"
          placeholder="Equipos, ligas o competiciones…"
          placeholderTextColor={muted}
          className="flex-1 py-3 text-sm leading-none text-foreground"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => setQuery('')} className="p-1">
            <Ionicons name="close-circle" size={16} color={muted} />
          </Pressable>
        ) : null}
      </View>

      {term && matches.length === 0 && leagues.length === 0 ? (
        <Card>
          <Text className="text-sm font-semibold text-foreground">Sin resultados</Text>
          <Text className="text-xs leading-4 text-muted">
            No encontramos partidos ni ligas con «{query.trim()}». Cuando el proveedor de datos publique ese evento,
            aparecerá aquí.
          </Text>
        </Card>
      ) : null}

      {matches.length > 0 ? (
        <View className="gap-3">
          <SectionHeader title="Partidos" subtitle={`${matches.length} resultados`} />
          <Card list>
            {matches.map((event) => (
              <Pressable
                key={event.id}
                accessibilityRole="button"
                onPress={() => nav.push(`/partido/${event.id}`)}
                className="flex-row items-center gap-2.5 py-3">
                <Crest text={competitionFor(event.competitionID).short} size="sm" />
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
                    {event.home.name} vs {event.away.name}
                  </Text>
                  <Text className="text-3xs text-muted" numberOfLines={1}>
                    {competitionFor(event.competitionID).name} ·{' '}
                    {event.status === 'live' ? `En directo · ${event.clock}` : formatMatchTime(event.start)}
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={13} color={muted} />
              </Pressable>
            ))}
          </Card>
        </View>
      ) : null}

      <View className="gap-3">
        <SectionHeader title="Ligas y competiciones" subtitle={`${leagues.length} disponibles`} />
        <Card list>
          {leagues.map((competition) => (
            <Pressable
              key={competition.id}
              accessibilityRole="button"
              onPress={() => nav.push(`/liga/${competition.id}`)}
              className="flex-row items-center gap-2.5 py-3">
              <Crest text={competition.short} size="sm" />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">{competition.name}</Text>
                <Text className="text-3xs text-muted">
                  {SPORTS.find((s) => s.id === competition.sport)?.label} · {competition.country}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={13} color={muted} />
            </Pressable>
          ))}
        </Card>
      </View>
    </PushedScreen>
  );
}
