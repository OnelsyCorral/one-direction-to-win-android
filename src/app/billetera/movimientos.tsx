import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { formatDateTime, formatMoney } from '@/components/odi/money';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { StatStrip } from '@/components/odi/stat-strip';
import { Segmented } from '@/components/segmented';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Transaction } from '@/features/odi/types';

const KIND_LABEL: Record<Transaction['kind'], string> = {
  deposit: 'Recarga',
  withdrawal: 'Extracción',
  bet: 'Apuesta',
  refund: 'Reembolso',
  subscription: 'Suscripción',
  win: 'Premio',
};

const STATUS_STYLE: Record<Transaction['status'], { label: string; pill: string; text: string }> = {
  pending: { label: 'En revisión', pill: 'border-warning/40 bg-warning/10', text: 'text-warning' },
  completed: { label: 'Completado', pill: 'border-success/40 bg-success/10', text: 'text-success' },
  rejected: { label: 'Rechazado', pill: 'border-danger/40 bg-danger/10', text: 'text-danger' },
};

/** The ledger: every movement with the status it really has, plus the summary totals. */
export default function MovimientosScreen() {
  const transactions = useOdiStore((s) => s.transactions);
  const requests = useOdiStore((s) => s.requests);
  const [filter, setFilter] = useState<'all' | 'CUP' | 'USD'>('all');

  const accent = useThemeColor('accent');
  const success = useThemeColor('success');
  const muted = useThemeColor('muted');

  const shown = filter === 'all' ? transactions : transactions.filter((t) => t.currency === filter);
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const deposited = transactions
    .filter((t) => t.kind === 'deposit' && t.status === 'completed')
    .reduce((acc, t) => acc + t.amount, 0);
  const withdrawn = transactions
    .filter((t) => t.kind === 'withdrawal' && t.status === 'completed')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  return (
    <PushedScreen title="Movimientos" subtitle="Historial financiero y solicitudes">
      <StatStrip
        stats={[
          { value: String(transactions.length), label: 'Movimientos' },
          { value: String(pendingCount), label: 'En revisión' },
          { value: deposited.toFixed(2), label: 'Recargado (CUP)' },
          { value: withdrawn.toFixed(2), label: 'Retirado (CUP)' },
        ]}
      />

      <Segmented
        values={['all', 'CUP', 'USD'] as const}
        labels={['Todo', 'CUP', 'USD']}
        value={filter}
        onChange={setFilter}
      />

      {pendingCount > 0 ? (
        <View className="flex-row items-center gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3">
          <Ionicons name="time-outline" size={14} color={muted} />
          <Text className="flex-1 text-3xs leading-4 text-muted">
            Tienes {pendingCount === 1 ? 'una solicitud' : `${pendingCount} solicitudes`} esperando aprobación. El saldo
            no se mueve hasta que se resuelven.
          </Text>
        </View>
      ) : null}

      <Card list>
        {shown.map((transaction) => {
          const status = STATUS_STYLE[transaction.status];
          const positive = transaction.amount > 0;
          return (
            <View key={transaction.id} className="flex-row items-center gap-2.5 py-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg bg-surface-tertiary">
                <Ionicons
                  name={positive ? 'arrow-down-outline' : 'arrow-up-outline'}
                  size={15}
                  color={positive ? success : accent}
                />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
                  {KIND_LABEL[transaction.kind]}
                </Text>
                {transaction.note ? (
                  <Text className="text-3xs text-muted" numberOfLines={1}>
                    {transaction.note}
                  </Text>
                ) : null}
                <View className="flex-row items-center gap-1.5">
                  <Text className="text-3xs text-muted">{formatDateTime(transaction.at)}</Text>
                  <View className={status.pill + ' rounded-full border px-1.5 py-0.5'}>
                    <Text className={status.text + ' text-3xs font-semibold'}>{status.label}</Text>
                  </View>
                </View>
              </View>
              <Text
                className="text-xs font-bold tabular-nums text-foreground"
                style={{ color: positive ? success : undefined }}>
                {positive ? '+' : '−'}
                {formatMoney(Math.abs(transaction.amount), transaction.currency)} {transaction.currency}
              </Text>
            </View>
          );
        })}
      </Card>

      <Text className="text-3xs leading-4 text-muted">
        «En revisión» significa que la solicitud está recibida y todavía no ejecutada: ni el pago ni la recarga han
        ocurrido. Cuando el equipo la resuelve, el estado cambia aquí.
      </Text>
    </PushedScreen>
  );
}
