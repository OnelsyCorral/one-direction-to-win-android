import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { Crest } from '@/components/odi/crest';
import { formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { Segmented } from '@/components/segmented';
import { useCupon } from '@/features/odi/hooks/use-cupon';
import { competitionFor } from '@/features/odi/seed';
import type { Currency } from '@/features/odi/types';
import { durations, easings } from '@/lib/motion';
import { useNav } from '@/lib/nav';

/**
 * The cupón — a modal sheet that holds the selections, the stake and the currency. Placing
 * the bet is the app's signature moment: the receipt stamp scales in with a ring and the
 * success haptic fires while the stake leaves the balance in the header.
 */
export default function CuponScreen() {
  const nav = useNav();
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const success = useThemeColor('success');
  const muted = useThemeColor('muted');
  const danger = useThemeColor('danger');

  const {
    slip,
    currency,
    setCurrency,
    stake,
    setStake,
    balances,
    total,
    potential,
    error,
    receipt,
    submit,
    dropSelection,
    emptySlip,
  } = useCupon();

  const stamp = useSharedValue(0);

  useEffect(() => {
    if (!receipt) return;
    stamp.set(0);
    stamp.set(withTiming(1, { duration: durations.draw, easing: easings.enter }));
  }, [receipt, stamp]);

  const stampStyle = useAnimatedStyle(() => ({
    opacity: stamp.get(),
    transform: [{ scale: 0.85 + stamp.get() * 0.15 }],
  }));

  if (receipt) {
    return (
      <View className="flex-1 items-center justify-center gap-5 bg-background px-6 pb-safe-offset-4 pt-safe-offset-2">
        <Animated.View style={stampStyle} className="items-center gap-3">
          <View className="h-20 w-20 items-center justify-center rounded-full border-2" style={{ borderColor: success }}>
            <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: success }}>
              <Ionicons name="checkmark" size={34} color={white} />
            </View>
          </View>
          <Text className="text-xl font-bold text-foreground">Apuesta confirmada</Text>
          <Text className="text-center text-xs leading-4 text-muted">
            {receipt.stake.toFixed(2)} {receipt.currency} apostados a cuota {receipt.odds.toFixed(2)}
          </Text>
        </Animated.View>
        <View className="w-full">
          <Card>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-muted">Ganancia potencial</Text>
              <Text className="text-lg font-bold tabular-nums text-success">
                {formatMoney(receipt.payout, receipt.currency)} {receipt.currency}
              </Text>
            </View>
            <Text className="text-3xs leading-4 text-muted">
              Importe estimado según la cuota. No es una ganancia garantizada: la apuesta se resuelve al final del
              partido.
            </Text>
          </Card>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar el comprobante"
          onPress={() => nav.back()}
          style={{ backgroundColor: accent }}
          className="w-full items-center rounded-full py-3.5">
          <Text className="text-sm font-bold" style={{ color: white }}>
            Listo
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-4 gap-4"
      keyboardShouldPersistTaps="handled">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-foreground">Cupón</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar cupón" onPress={() => nav.back()} className="p-2">
          <Ionicons name="close" size={22} color={muted} />
        </Pressable>
      </View>

      {slip.length === 0 ? (
        <Card>
          <View className="items-center gap-3 py-4">
            <Ionicons name="receipt-outline" size={30} color={muted} />
            <Text className="text-sm font-semibold text-foreground">Tu cupón está vacío</Text>
            <Text className="text-center text-xs leading-4 text-muted">
              Toca una cuota en cualquier partido para añadirla. Puedes combinar selecciones de partidos distintos.
            </Text>
          </View>
        </Card>
      ) : (
        <>
          <Card list>
            {slip.map((selection) => (
              <View key={selection.key} className="gap-1 py-3">
                <View className="flex-row items-center gap-2">
                  <Crest text={competitionFor(selection.competitionID).short} size="xs" />
                  <Text className="flex-1 text-3xs text-muted" numberOfLines={1}>
                    {selection.matchLabel}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Quitar ${selection.selection}`}
                    onPress={() => dropSelection(selection.key)}
                    className="p-1">
                    <Ionicons name="trash-outline" size={14} color={muted} />
                  </Pressable>
                </View>
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-1">
                    <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
                      {selection.selection}
                    </Text>
                    <Text className="text-3xs text-muted" numberOfLines={1}>
                      {selection.marketName}
                    </Text>
                  </View>
                  <View className="rounded-md bg-surface-tertiary px-2 py-1">
                    <Text className="text-xs font-bold tabular-nums" style={{ color: accent }}>
                      {selection.price.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Card>

          <View className="gap-2">
            <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Moneda</Text>
            <Segmented
              values={['CUP', 'USD'] as const}
              labels={['CUP', 'USD']}
              value={currency}
              onChange={(value: Currency) => setCurrency(value)}
            />
            <Text className="text-3xs text-muted">
              Disponible: {formatMoney(balances[currency], currency)} {currency}
            </Text>
          </View>

          <View className="gap-2">
            <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Importe</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
              <TextInput
                value={String(stake)}
                onChangeText={(value) => setStake(Number(value.replace(',', '.')) || 0)}
                keyboardType="decimal-pad"
                accessibilityLabel="Importe de la apuesta"
                placeholder="0"
                placeholderTextColor={muted}
                className="flex-1 py-3 text-base font-semibold leading-none text-foreground"
              />
              <Text className="text-xs font-semibold text-muted">{currency}</Text>
            </View>
            <View className="flex-row gap-2">
              {[50, 100, 250, 500].map((quick) => (
                <Pressable
                  key={quick}
                  accessibilityRole="button"
                  accessibilityLabel={`Apostar ${quick} ${currency}`}
                  onPress={() => setStake(quick)}
                  className="flex-1 items-center rounded-lg border border-border bg-surface py-2">
                  <Text className="text-3xs font-semibold text-foreground">{quick}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Card>
            <View className="flex-row items-center justify-between gap-1.5">
              <Text className="text-xs text-muted">Selecciones</Text>
              <Text className="text-xs font-semibold text-foreground">{slip.length}</Text>
            </View>
            <View className="flex-row items-center justify-between gap-1.5">
              <Text className="text-xs text-muted">Cuota total</Text>
              <Text className="text-xs font-semibold tabular-nums text-foreground">{total.toFixed(2)}</Text>
            </View>
            <View className="flex-row items-center justify-between gap-1.5">
              <Text className="text-xs text-muted">Ganancia potencial</Text>
              <Text className="text-sm font-bold tabular-nums" style={{ color: success }}>
                {formatMoney(potential, currency)} {currency}
              </Text>
            </View>
            <Text className="text-3xs leading-4 text-muted">
              Estimado según la cuota actual. La cuota puede cambiar antes de confirmar.
            </Text>
          </Card>

          {error ? (
            <View className="flex-row items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3">
              <Ionicons name="alert-circle" size={14} color={danger} />
              <Text className="flex-1 text-3xs leading-4 text-danger">{error}</Text>
            </View>
          ) : null}

          <View className="flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Vaciar el cupón"
              onPress={emptySlip}
              className="items-center justify-center rounded-full border border-border px-5 py-3.5">
              <Text className="text-xs font-semibold text-muted">Vaciar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Apostar ${stake.toFixed(2)} ${currency}`}
              onPress={submit}
              style={{ backgroundColor: accent }}
              className="flex-1 items-center rounded-full py-3.5">
              <Text className="text-sm font-bold" style={{ color: white }}>
                Apostar {stake.toFixed(2)} {currency}
              </Text>
            </Pressable>
          </View>
          <Text className="text-center text-3xs text-muted">Juega con responsabilidad. Solo mayores de 18 años.</Text>
        </>
      )}
    </ScrollView>
  );
}
