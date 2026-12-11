import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { formatDay, formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Segmented } from '@/components/segmented';
import { MONEY_LIMITS, useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency } from '@/features/odi/types';

const OPTIONS: Currency[] = ['CUP', 'USD'];

const METHODS: Record<Currency, string[]> = {
  CUP: ['Transfermóvil', 'Efectivo · agente', 'Tarjeta nacional'],
  USD: ['USDT (TRC-20)', 'PayPal', 'Zelle', 'Tarjeta internacional'],
};

/**
 * A deposit request. It never touches the balance: the money shows up only after an operator
 * approves the reference, so the screen says "en revisión" and lists the request in the
 * movements with that status. Claiming otherwise would be lying about a financial operation.
 */
export default function RecargarScreen() {
  const requestDeposit = useOdiStore((s) => s.requestDeposit);
  const requests = useOdiStore((s) => s.requests);
  const balances = useOdiStore((s) => s.balances);

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');

  const [currency, setCurrency] = useState<Currency>('CUP');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS.CUP[0]);
  const [reference, setReference] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const limits = MONEY_LIMITS[currency];
  const pending = requests.filter((r) => r.status === 'pending' && r.amount > 0);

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
    const result = await requestDeposit(currency, Number(amount.replace(',', '.')), method, reference.trim());
    setSending(false);
    setOk(result.ok);
    setMessage(result.message);
    if (result.ok) {
      Presets.System.notificationSuccess();
      setAmount('');
      setReference('');
      return;
    }
    Presets.System.notificationWarning();
  }

  return (
    <PushedScreen title="Recargar" subtitle="Solicitud sujeta a revisión antes de acreditarse">
      <Card>
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-muted">Saldo {currency}</Text>
          <Text className="text-base font-bold tabular-nums text-foreground">
            {formatMoney(balances[currency], currency)} {currency}
          </Text>
        </View>
        <Text className="text-3xs leading-4 text-muted">
          Mínimo {formatMoney(limits.depositMin, currency)} {currency}. El saldo se acredita solo cuando el equipo
          verifica el pago; una captura por sí sola no acredita fondos.
        </Text>
      </Card>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Moneda</Text>
        <Segmented values={OPTIONS} labels={['CUP', 'USD']} value={currency} onChange={changeCurrency} />
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Método</Text>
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
            accessibilityLabel="Importe de la recarga"
            placeholder={`${limits.depositMin}`}
            placeholderTextColor={muted}
            className="flex-1 py-3 text-base font-semibold leading-none text-foreground"
          />
          <Text className="text-xs font-semibold text-muted">{currency}</Text>
        </View>
        <View className="flex-row gap-2">
          {(currency === 'CUP' ? [500, 1000, 2000, 5000] : [5, 20, 50, 100]).map((quick) => (
            <Pressable
              key={quick}
              accessibilityRole="button"
              onPress={() => setAmount(String(quick))}
              className="flex-1 items-center rounded-lg border border-border bg-surface py-2">
              <Text className="text-3xs font-semibold text-foreground">{quick}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">
          Referencia del pago (opcional)
        </Text>
        <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
          <TextInput
            value={reference}
            onChangeText={setReference}
            accessibilityLabel="Referencia del pago"
            placeholder="Nº de operación o comprobante"
            placeholderTextColor={muted}
            className="flex-1 py-3 text-sm leading-none text-foreground"
          />
        </View>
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
        accessibilityLabel="Enviar solicitud de recarga"
        onPress={submit}
        style={{ backgroundColor: accent }}
        className="items-center rounded-full py-3.5">
        <Text className="text-sm font-bold" style={{ color: white }}>
          Solicitar recarga
        </Text>
      </Pressable>

      {pending.length > 0 ? (
        <View className="gap-2">
          <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Recargas en revisión</Text>
          {pending.map((request) => (
            <View
              key={request.id}
              className="flex-row items-center justify-between rounded-xl border border-warning/40 bg-warning/10 p-3">
              <View className="gap-0.5">
                <Text className="text-xs font-semibold text-foreground">
                  {formatMoney(request.amount, request.currency)} {request.currency}
                </Text>
                <Text className="text-3xs text-muted">
                  {request.method} · {formatDay(request.at)}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Ionicons name="time-outline" size={12} color={warning} />
                <Text className="text-3xs font-semibold text-warning">En revisión</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}

    </PushedScreen>
  );
}
