import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Image } from '@/components/image';
import { AppHeader } from '@/components/odi/app-header';
import { Crest } from '@/components/odi/crest';
import { ExpertCard } from '@/components/odi/expert-card';
import { HeroBanner } from '@/components/odi/hero-banner';
import { SectionHeader } from '@/components/odi/match-card';
import { formatMatchTime } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { RiskPill, StatStrip } from '@/components/odi/stat-strip';
import { TabScreen } from '@/components/odi/tab-screen';
import { Segmented } from '@/components/segmented';
import { EXPERTS, competitionFor } from '@/features/odi/seed';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Pick, SavedPick } from '@/features/odi/types';
import lionInsight from '@/assets/images/brand/lion-insight.png';
import { useNav } from '@/lib/nav';

type Tab = 'for-you' | 'experts' | 'my-picks';

const LIST_TITLES: Record<Tab, string> = {
  'for-you': 'Picks recomendados',
  experts: 'Todos los expertos',
  'my-picks': 'Mis picks guardados',
};

function PickRow({ pick }: { pick: Pick }) {
  const nav = useNav();
  const muted = useThemeColor('muted');
  const competition = competitionFor(pick.competitionID);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${pick.matchLabel}, ${pick.selection} a ${pick.price.toFixed(2)}`}
      onPress={() => nav.push(`/pick/${pick.id}`)}
      className="flex-row items-center gap-2.5 py-3">
      <Crest text={competition.short} size="sm" />
      <View className="flex-1 gap-0.5">
        <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
          {pick.matchLabel}
        </Text>
        <Text className="text-3xs text-muted" numberOfLines={1}>
          {competition.name} · {formatMatchTime(pick.start)}
        </Text>
        <View className="flex-row items-center gap-1.5">
          <Text className="flex-shrink text-3xs text-muted" numberOfLines={1}>
            {pick.selection}
          </Text>
          <View className="rounded-md bg-surface-tertiary px-1.5 py-0.5">
            <Text className="text-3xs font-bold tabular-nums text-accent">{pick.price.toFixed(2)}</Text>
          </View>
        </View>
      </View>
      <View className="items-end gap-1">
        <RiskPill risk={pick.risk} />
        <Ionicons name="arrow-forward" size={13} color={muted} />
      </View>
    </Pressable>
  );
}

function SavedRow({ entry, pick }: { entry: SavedPick; pick: Pick | undefined }) {
  if (!pick) return null;
  const won = entry.result === 'won';
  const lost = entry.result === 'lost';
  return (
    <View className="flex-row items-center gap-2.5 py-3">
      <Crest text={competitionFor(pick.competitionID).short} size="sm" />
      <View className="flex-1 gap-0.5">
        <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
          {pick.matchLabel}
        </Text>
        <Text className="text-3xs text-muted" numberOfLines={1}>
          {pick.selection} · {formatMatchTime(entry.savedAt)}
        </Text>
      </View>
      <View
        className={
          won
            ? 'rounded-full border border-success/40 bg-success/10 px-2 py-0.5'
            : lost
              ? 'rounded-full border border-danger/40 bg-danger/10 px-2 py-0.5'
              : 'rounded-full border border-border bg-surface-tertiary px-2 py-0.5'
        }>
        <Text
          className={
            won ? 'text-3xs font-bold text-success' : lost ? 'text-3xs font-bold text-danger' : 'text-3xs font-bold text-muted'
          }>
          {won ? 'Ganado' : lost ? 'Perdido' : 'Pendiente'}
        </Text>
      </View>
      <Text className="w-10 text-right text-xs font-bold tabular-nums text-foreground">{pick.price.toFixed(2)}</Text>
    </View>
  );
}

/** Predicciones: the expert desk, the picks, and the user's own record. */
export default function PrediccionesScreen() {
  const picks = useOdiStore((s) => s.picks);
  const saved = useOdiStore((s) => s.savedPicks);
  const followed = useOdiStore((s) => s.followedExperts);
  const toggleFollow = useOdiStore((s) => s.toggleFollowExpert);
  const [tab, setTab] = useState<Tab>('for-you');
  const muted = useThemeColor('muted');

  const won = saved.filter((s) => s.result === 'won').length;
  const lost = saved.filter((s) => s.result === 'lost').length;
  const settled = won + lost;
  const winRate = settled === 0 ? '—' : `${Math.round((won / settled) * 100)}%`;

  return (
    <TabScreen>
      <AppHeader />

      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-2xl font-bold text-foreground">Predicciones</Text>
          <Text className="text-xs leading-4 text-muted">
            Explora predicciones de expertos, picks recomendados y análisis detallados.
          </Text>
        </View>
        <Image source={lionInsight} className="h-24 w-28" contentFit="contain" accessibilityLabel="" />
      </View>

      <Segmented
        values={['for-you', 'experts', 'my-picks'] as const}
        labels={['Para ti', 'Expertos', 'Mis picks']}
        value={tab}
        onChange={setTab}
      />

      {tab === 'for-you' ? (
        <HeroBanner
          eyebrow="Visión experta"
          eyebrowSymbol="flash"
          title="Picks inteligentes. Más ganancias."
          body="Sigue a los mejores expertos y recibe predicciones basadas en datos, con análisis y estadísticas."
          action="Ver expertos"
          onPress={() => setTab('experts')}
          art={lionInsight}
        />
      ) : null}

      <View className="gap-3">
        <SectionHeader
          title={tab === 'experts' ? 'Expertos' : 'Expertos de la semana'}
          subtitle={`${followed.length} seguidos`}
        />
        <View className="gap-2">
          {EXPERTS.map((expert) => (
            <ExpertCard
              key={expert.id}
              expert={expert}
              following={followed.includes(expert.id)}
              onToggleFollow={() => toggleFollow(expert.id)}
            />
          ))}
        </View>
      </View>

      <View className="gap-3">
        <SectionHeader
          title={LIST_TITLES[tab]}
          subtitle={tab === 'my-picks' ? `${saved.length} guardados` : 'Combina dos o más para multiplicar la cuota'}
          onSeeAll={tab === 'for-you' ? () => setTab('my-picks') : undefined}
        />
        <Card list>
          {tab === 'my-picks'
            ? saved
                .slice(0, 6)
                .map((entry) => (
                  <SavedRow key={`${entry.pickID}-${entry.savedAt}`} entry={entry} pick={picks.find((p) => p.id === entry.pickID)} />
                ))
            : picks.map((pick) => <PickRow key={pick.id} pick={pick} />)}
        </Card>
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="information-circle-outline" size={11} color={muted} />
          <Text className="flex-1 text-3xs text-muted">
            Probabilidad estimada por el sistema, no garantizada. Cuotas reales, no promesas de premio.
          </Text>
        </View>
      </View>

      <View className="gap-3">
        <SectionHeader title="Mis predicciones" onSeeAll={() => setTab('my-picks')} />
        <StatStrip
          stats={[
            { value: String(saved.length), label: 'Picks' },
            { value: String(won), label: 'Ganados' },
            { value: String(lost), label: 'Perdidos' },
            { value: winRate, label: 'Acierto' },
          ]}
        />
      </View>
    </TabScreen>
  );
}
