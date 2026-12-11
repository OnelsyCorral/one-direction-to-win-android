import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useThemeColor } from 'heroui-native';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Presets } from 'react-native-pulsar';
import { Card } from '@/components/card';

import { Crest } from '@/components/odi/crest';
import { formatDateTime, formatMatchTime } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { RiskPill } from '@/components/odi/stat-strip';
import { EXPERTS, competitionFor } from '@/features/odi/seed';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { useNav } from '@/lib/nav';

/**
 * A pick's full analysis: the numbers, the reasoning, the source and how fresh it is, plus
 * the two honest caveats the brief requires — probability is an estimate, not a promise, and
 * the price is the market's, not a guaranteed return. Opening it spends one credit of the
 * active plan.
 */
export default function PickScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const nav = useNav();
  const pick = useOdiStore((s) => s.picks.find((p) => p.id === id));
  const savePick = useOdiStore((s) => s.savePick);
  const savedPicks = useOdiStore((s) => s.savedPicks);
  const spendAnalysis = useOdiStore((s) => s.spendAnalysis);
  const addToSlip = useOdiStore((s) => s.addToSlip);
  const subscription = useOdiStore((s) => s.subscription);
  const plans = useOdiStore((s) => s.plans);
  const events = useOdiStore((s) => s.events);

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');

  const [creditError, setCreditError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    spendAnalysis().then((result) => {
      if (!cancelled && !result.ok) setCreditError(result.message);
    });
    return () => {
      cancelled = true;
    };
  }, [spendAnalysis]);

  if (!pick) {
    return (
      <PushedScreen title="Análisis">
        <Text className="text-sm text-muted">Este análisis ya no está disponible.</Text>
      </PushedScreen>
    );
  }

  const competition = competitionFor(pick.competitionID);
  const expert = EXPERTS.find((e) => e.id === pick.expertID);
  const plan = subscription ? plans.find((p) => p.id === subscription.planID) : undefined;
  const saved = savedPicks.some((s) => s.pickID === pick.id);
  const event = events.find((e) => e.id === pick.matchID);

  const remaining =
    subscription && plan && plan.analyses !== null
      ? Math.max(0, plan.analyses - subscription.analysesUsed)
      : null;

  return (
    <PushedScreen title={pick.matchLabel} subtitle={`${competition.name} · ${formatMatchTime(pick.start)}`}>
      <Card>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Crest text={competition.short} size="sm" />
            <View>
              <Text className="text-xs font-semibold text-foreground">{pick.marketName}</Text>
              <Text className="text-3xs text-muted">{expert ? `Por ${expert.name}` : pick.source}</Text>
            </View>
          </View>
          <RiskPill risk={pick.risk} />
        </View>

        <View className="flex-row items-center justify-between rounded-xl bg-surface-secondary p-3">
          <View className="flex-1 gap-0.5">
            <Text className="text-3xs uppercase tracking-wide text-muted">Selección</Text>
            <Text className="text-sm font-bold text-foreground">{pick.selection}</Text>
          </View>
          <View className="items-end gap-0.5">
            <Text className="text-3xs uppercase tracking-wide text-muted">Cuota</Text>
            <Text className="text-lg font-bold tabular-nums" style={{ color: accent }}>
              {pick.price.toFixed(2)}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="flex-1 gap-0.5">
            <Text className="text-3xs uppercase tracking-wide text-muted">Probabilidad estimada</Text>
            <Text className="text-base font-bold tabular-nums text-foreground">{pick.probability}%</Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-3xs uppercase tracking-wide text-muted">Valor esperado</Text>
            <Text className="text-base font-bold tabular-nums" style={{ color: pick.price * (pick.probability / 100) > 1 ? success : warning }}>
              {(pick.price * (pick.probability / 100)).toFixed(2)}
            </Text>
          </View>
        </View>
        {event ? (
          <Text className="text-3xs text-muted">
            Marcador actual: {event.score ? `${event.score[0]} – ${event.score[1]}` : 'aún no empieza'}
            {event.clock ? ` · ${event.clock}` : ''}
          </Text>
        ) : null}
      </Card>

      <Card>
        <Text className="text-xs font-semibold text-foreground">Por qué este pick</Text>
        <Text className="text-xs leading-5 text-muted">{pick.rationale}</Text>
        <View className="flex-row items-center gap-1.5 border-t border-border pt-2.5">
          <Ionicons name="analytics-outline" size={11} color={muted} />
          <Text className="text-3xs text-muted">
            Fuente: {pick.source} · actualizado {formatDateTime(pick.updatedAt)}
          </Text>
        </View>
      </Card>

      <View className="flex-row items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3">
        <Ionicons name="information-circle-outline" size={14} color={warning} />
        <Text className="flex-1 text-3xs leading-4 text-muted">
          La probabilidad es una estimación del sistema, no una garantía. La cuota es la del mercado en este momento
          y puede cambiar antes de confirmar la apuesta.
        </Text>
      </View>

      {creditError ? (
        <View className="gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3">
          <Text className="text-3xs leading-4 text-danger">{creditError}</Text>
          <Pressable accessibilityRole="button" onPress={() => nav.push('/planes')}>
            <Text className="text-3xs font-bold" style={{ color: accent }}>
              Ver planes →
            </Text>
          </Pressable>
        </View>
      ) : null}

      {remaining !== null ? (
        <Text className="text-3xs text-muted">
          {remaining === 1 ? '1 análisis restante en tu plan' : `${remaining} análisis restantes en tu plan`}
        </Text>
      ) : null}

      <View className="gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Añadir al cupón"
          onPress={() => {
            Presets.System.selection();
            addToSlip({
              key: `${pick.id}-pick`,
              matchID: pick.matchID,
              matchLabel: pick.matchLabel,
              competitionID: pick.competitionID,
              marketName: pick.marketName,
              outcomeLabel: pick.selection,
              selection: pick.selection,
              price: pick.price,
              sport: 'football',
            });
            nav.back();
          }}
          style={{ backgroundColor: accent }}
          className="items-center rounded-full py-3.5">
          <Text className="text-sm font-bold" style={{ color: white }}>
            Apostar esta selección
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Pick guardado' : 'Guardar pick'}
          onPress={() => {
            Presets.System.selection();
            savePick(pick.id);
          }}
          className="items-center rounded-full border border-border py-3">
          <Text className={saved ? 'text-xs font-semibold text-accent' : 'text-xs font-semibold text-muted'}>
            {saved ? 'Guardado en tus picks' : 'Guardar en mis picks'}
          </Text>
        </Pressable>
      </View>
    </PushedScreen>
  );
}
