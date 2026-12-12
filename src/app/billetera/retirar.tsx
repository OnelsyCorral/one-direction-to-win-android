import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { formatDateTime, formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Segmented } from '@/components/segmented';
import { MONEY_LIMITS, useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency } from '@/features/odi/types';

const OPTIONS: Currency[] = ['CUP', 'USD'];
const METHODS: Record<Currency, string[]> = {
  CUP: ['Transfermóvil', 'Efectivo · agente'],
  USD: ['USDT (TRC-20)', 'PayPal', 'Zelle'],
};

const COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * A withdrawal request. It reserves the money (leaves the available balance) and sits in
 * review until an operator pays it out — never "sent". The 24-hour rule is global: one
 * withdrawal per day in either currency, counted from the last one.
 */
export default function RetirarScreen() {
  const requestWithdrawal = useOdiStore((s) => s.requestWithdrawal);
  const balances = useOdiStore((s) => s.balances);
  const reserved = useOdiStore((s) => s.reserved);
  const lastCompletedWithdrawalAt = useOdiStore((s) => s.lastCompletedWithdrawalAt);

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');

  const [currency, setCurrency] = useState<Currency>('USD');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS.USD[0]);
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const limits = MONEY_LIMITS[currency];
  const elapsed = lastCompletedWithdrawalAt ? Date.now() - new Date(lastCompletedWithdrawalAt).getTime() : COOLDOWN_MS;
  const blockedUntil = lastCompletedWithdrawalAt
    ? new Date(new Date(lastCompletedWithdrawalAt).getTime() + COOLDOWN_MS).toISOString()
    : null;
  const coolingDown = elapsed < COOLDOWN_MS;

  function changeCurrency(next: Currency) {
    setCurrency(next);
    setMethod(METHODS[next][0]);
    setAmount('');
    setMessage(null);
  }

  const [sending, setSending] = useState(false);

  async function submit() {
    if (sending) return;
    setSending(true);
    const result = await requestWithdrawal(currency, Number(amount.replace(',', '.')), method);
    setSending(false);
    setOk(result.ok);
    setMessage(result.message);
    if (!result.ok) {
      Presets.System.notificationWarning();
      return;
    }
    Presets.System.notificationSuccess();
    setAmount('');
  }

  return (
    <PushedScreen title="Retirar" subtitle="Solicitud sujeta a revisión antes del pago">
      <Card>
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-muted">Disponible {currency}</Text>
          <Text className="text-base font-bold tabular-nums text-foreground">
            {formatMoney(balances[currency], currency)} {currency}
          </Text>
        </View>
        {reserved[currency] > 0 ? (
          <View className="flex-row items-center justify-between">
            <Text className="text-3xs text-muted">Reservado en solicitudes</Text>
            <Text className="text-3xs tabular-nums text-warning">
              {formatMoney(reserved[currency], currency)} {currency}
            </Text>
          </View>
        ) : null}
        <Text className="text-3xs leading-4 text-muted">
          Mínimo {formatMoney(limits.withdrawMin, currency)} · máximo {formatMoney(limits.withdrawMax, currency)} por
          operación. Una extracción cada 24 horas, en cualquier moneda.
        </Text>
      </Card>

      <View
        className={
          coolingDown
            ? 'flex-row items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3'
            : 'flex-row items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3'
        }>
        <Ionicons name={coolingDown ? 'time-outline' : 'checkmark-circle-outline'} size={14} color={coolingDown ? warning : success} />
        <Text className="flex-1 text-3xs leading-4 text-muted">
          {coolingDown && blockedUntil
            ? `Retiro bloqueado por la regla de 24 h. Próxima extracción disponible: ${formatDateTime(blockedUntil)}.`
            : 'Puedes solicitar una extracción ahora. La siguiente, dentro de 24 horas (en cualquier moneda).'}
        </Text>
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Moneda</Text>
        <Segmented values={OPTIONS} labels={['CUP', 'USD']} value={currency} onChange={changeCurrency} />
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Método de pago</Text>
        <View className="flex-row flex-wrap gap-2">
          {METHODS[currency].map((option) => {
            const selected = option === method;
            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setMethod(option)}
                style={selected ? { backgroundColor: accent } : undefined}
                className={
                  selected
                    ? 'rounded-full border border-accent px-3.5 py-2'
                    : 'rounded-full border border-border bg-surface px-3.5 py-2'
                }>
                <Text className={selected ? 'text-xs font-semibold' : 'text-xs font-semibold text-muted'} style={selected ? { color: white } : undefined}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Importe</Text>
        <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            accessibilityLabel="Importe de la extracción"
            placeholder={currency === 'USD' ? '1.00' : '100'}
            placeholderTextColor={muted}
            className="flex-1 py-3 text-base font-semibold leading-none text-foreground"
          />
          <Text className="text-xs font-semibold text-muted">{currency}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setAmount(String(balances[currency]))}
          className="self-start rounded-lg border border-border bg-surface px-3 py-1.5">
          <Text className="text-3xs font-semibold text-foreground">Retirar todo el saldo</Text>
        </Pressable>
      </View>

      {message ? (
        <View
          className={
            ok
              ? 'flex-row items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3'
              : 'flex-row items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3'
          }>
          <Ionicons name={ok ? 'time-outline' : 'alert-circle'} size={14} color={ok ? success : undefined} />
          <Text className={ok ? 'flex-1 text-3xs leading-4 text-success' : 'flex-1 text-3xs leading-4 text-danger'}>
            {message}
          </Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Enviar solicitud de extracción"
        onPress={submit}
        style={{ backgroundColor: accent }}
        className="items-center rounded-full py-3.5">
        <Text className="text-sm font-bold" style={{ color: white }}>
          Solicitar extracción
        </Text>
      </Pressable>

      <Text className="text-3xs leading-4 text-muted">
        La solicitud queda en revisión. El importe se reserva mientras se procesa y vuelve a tu saldo si se rechaza.
        Nunca damos una extracción por enviada antes de que el pago esté hecho.
      </Text>
    </PushedScreen>
  );
}
