import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Crest } from '@/components/odi/crest';
import { formatDateTime, formatMoney } from '@/components/odi/money';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { StatStrip } from '@/components/odi/stat-strip';
import { Segmented } from '@/components/segmented';
import { competitionFor } from '@/features/odi/seed';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Bet, BetStatus } from '@/features/odi/types';

const STATUS_STYLE: Record<BetStatus, { label: string; pill: string; text: string }> = {
  pending: { label: 'Pendiente', pill: 'border-border bg-surface-tertiary', text: 'text-muted' },
  won: { label: 'Ganada', pill: 'border-success/40 bg-success/10', text: 'text-success' },
  lost: { label: 'Perdida', pill: 'border-danger/40 bg-danger/10', text: 'text-danger' },
  void: { label: 'Anulada', pill: 'border-border bg-surface-tertiary', text: 'text-muted' },
};

const FILTERS = ['all', 'pending', 'won', 'lost'] as const;
type Filter = (typeof FILTERS)[number];

function BetCard({ bet }: { bet: Bet }) {
  const success = useThemeColor('success');
  const muted = useThemeColor('muted');
  const status = STATUS_STYLE[bet.status];
  const competition = competitionFor(bet.selections[0]?.competitionID ?? 'ucl');

  return (
    <Card>
      <View className="flex-row items-center gap-2">
        <Crest text={competition.short} size="sm" />
        <Text className="flex-1 text-3xs text-muted" numberOfLines={1}>
          {bet.selections.length === 1 ? 'Apuesta simple' : `Combinada · ${bet.selections.length} selecciones`} ·{' '}
          {formatDateTime(bet.placedAt)}
        </Text>
        <View className={status.pill + ' rounded-full border px-2 py-0.5'}>
          <Text className={status.text + ' text-3xs font-bold'}>{status.label}</Text>
        </View>
      </View>

      <View className="gap-1.5">
        {bet.selections.map((selection) => (
          <View key={selection.key} className="gap-0.5">
            <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
              {selection.matchLabel}
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-3xs text-muted" numberOfLines={1}>
                {selection.marketName} · {selection.selection}
              </Text>
              <Text className="text-3xs font-semibold tabular-nums text-foreground">
                {selection.price.toFixed(2)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between border-t border-border pt-2.5">
        <View className="gap-0.5">
          <Text className="text-3xs text-muted">Importe</Text>
          <Text className="text-xs font-semibold tabular-nums text-foreground">
            {formatMoney(bet.stake, bet.currency)} {bet.currency}
          </Text>
        </View>
        <View className="gap-0.5">
          <Text className="text-3xs text-muted">Cuota total</Text>
          <Text className="text-xs font-semibold tabular-nums text-foreground">{bet.totalOdds.toFixed(2)}</Text>
        </View>
        <View className="items-end gap-0.5">
          <Text className="text-3xs text-muted">{bet.status === 'won' ? 'Ganancia' : 'Ganancia potencial'}</Text>
          <Text className="text-sm font-bold tabular-nums" style={{ color: bet.status === 'won' ? success : muted }}>
            {formatMoney(bet.payout ?? bet.potentialReturn, bet.currency)} {bet.currency}
          </Text>
        </View>
      </View>
    </Card>
  );
}

/** Every bet, with the result it really has and the maths behind the payout. */
export default function ApuestasScreen() {
  const bets = useOdiStore((s) => s.bets);
  const [filter, setFilter] = useState<Filter>('all');

  const won = bets.filter((b) => b.status === 'won').length;
  const lost = bets.filter((b) => b.status === 'lost').length;
  const settled = won + lost;
  const rate = settled === 0 ? '—' : `${Math.round((won / settled) * 100)}%`;
  const shown = filter === 'all' ? bets : bets.filter((b) => b.status === filter);

  const muted = useThemeColor('muted');

  return (
    <PushedScreen title="Historial de apuestas" subtitle="Simples y combinadas, con su liquidación">
      <StatStrip
        stats={[
          { value: String(bets.length), label: 'Apuestas' },
          { value: String(won), label: 'Ganadas' },
          { value: String(lost), label: 'Perdidas' },
          { value: rate, label: 'Acierto' },
        ]}
      />

      <Segmented
        values={FILTERS}
        labels={['Todas', 'Pendientes', 'Ganadas', 'Perdidas']}
        value={filter}
        onChange={setFilter}
      />

      {shown.length === 0 ? (
        <Card>
          <View className="items-center gap-2 py-4">
            <Ionicons name="receipt-outline" size={22} color={muted} />
            <Text className="text-sm font-semibold text-foreground">Sin apuestas en este filtro</Text>
            <Text className="text-center text-3xs leading-4 text-muted">
              Cuando coloques un cupón aparecerá aquí con su estado y su liquidación.
            </Text>
          </View>
        </Card>
      ) : (
        shown.map((bet) => <BetCard key={bet.id} bet={bet} />)
      )}

      <Text className="text-3xs leading-4 text-muted">
        La ganancia se calcula como importe × cuota total. Una apuesta se paga solo cuando sus selecciones terminan y el
        resultado se confirma; mientras está pendiente, el retorno es una estimación.
      </Text>
    </PushedScreen>
  );
}
