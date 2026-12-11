import { Text, View } from 'react-native';

import type { PickRisk } from '@/features/odi/types';

/** The divided horizontal stat strip (128 / Bets · 76 / Won · 59% / Win rate). */
export function StatStrip({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <View className="flex-row items-center rounded-xl border border-border bg-surface-secondary px-2 py-3">
      {stats.map((stat, index) => (
        <View key={stat.label} className="flex-1 items-center gap-0.5">
          {index > 0 ? (
            <View className="absolute -left-0 h-8 w-px bg-border" />
          ) : null}
          <Text className="text-lg font-bold tabular-nums text-foreground">{stat.value}</Text>
          <Text className="text-3xs text-muted">{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

/** "Alta" / "Media" confidence as a coloured pill. Estimated confidence, never a guarantee. */
export function RiskPill({ risk }: { risk: PickRisk }) {
  const high = risk === 'Media';
  return (
    <View
      className={
        high
          ? 'rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5'
          : 'rounded-full border border-success/40 bg-success/10 px-2 py-0.5'
      }>
      <Text className={high ? 'text-3xs font-bold text-warning' : 'text-3xs font-bold text-success'}>
        {high ? 'Media' : 'Alta'}
      </Text>
    </View>
  );
}
