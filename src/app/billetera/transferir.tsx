import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Segmented } from '@/components/segmented';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency } from '@/features/odi/types';

const OPTIONS: Currency[] = ['CUP', 'USD'];

/**
 * A transfer to another player by their account ID. Without a shared server there is no one
 * to move the money to, so this screen is explicit about it rather than pretending to send:
 * the recipient is checked and the form explains that transfers activate when the shared
 * backend is connected.
 */
export default function TransferirScreen() {
  const balances = useOdiStore((s) => s.balances);
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const warning = useThemeColor('warning');

  const [currency, setCurrency] = useState<Currency>('CUP');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [checked, setChecked] = useState(false);

  const valid = recipient.trim().length >= 5 && Number(amount.replace(',', '.')) > 0;

  return (
    <PushedScreen title="Transferir" subtitle="Envía saldo a otra cuenta de la plataforma">
      <View className="flex-row items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3">
        <Ionicons name="information-circle-outline" size={14} color={warning} />
        <Text className="flex-1 text-3xs leading-4 text-muted">
          Las transferencias entre cuentas todavía no están habilitadas: mueven dinero real entre dos personas y se
          activan con la verificación de cada cuenta y las reglas del equipo. Tus saldos ya viven en tu cuenta del
          servidor, así que nada de esto depende de este teléfono.
        </Text>
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Moneda</Text>
        <Segmented values={OPTIONS} labels={['CUP', 'USD']} value={currency} onChange={setCurrency} />
        <Text className="text-3xs text-muted">
          Disponible: {formatMoney(balances[currency], currency)} {currency}
        </Text>
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Cuenta destino</Text>
        <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
          <Ionicons name="person-outline" size={15} color={muted} />
          <TextInput
            value={recipient}
            onChangeText={(value) => {
              setRecipient(value);
              setChecked(false);
            }}
            keyboardType="number-pad"
            accessibilityLabel="ID de la cuenta destino"
            placeholder="ID de la cuenta"
            placeholderTextColor={muted}
            className="flex-1 py-3 text-sm leading-none text-foreground"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Comprobar cuenta"
          onPress={() => setChecked(true)}
          className="self-start rounded-lg border border-border bg-surface px-3 py-1.5">
          <Text className="text-3xs font-semibold text-foreground">Comprobar cuenta</Text>
        </Pressable>
        {checked ? (
          <Text className="text-3xs leading-4 text-warning">
            La verificación de la cuenta {recipient.trim()} llegará con las transferencias entre jugadores.
          </Text>
        ) : null}
      </View>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Importe</Text>
        <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            accessibilityLabel="Importe a transferir"
            placeholder="0"
            placeholderTextColor={muted}
            className="flex-1 py-3 text-base font-semibold leading-none text-foreground"
          />
          <Text className="text-xs font-semibold text-muted">{currency}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: true }}
        accessibilityLabel="Transferencia no disponible todavía"
        className="items-center rounded-full py-3.5 opacity-50"
        style={{ backgroundColor: accent }}>
        <Text className="text-sm font-bold" style={{ color: white }}>
          Transferir{valid ? ` ${amount} ${currency}` : ''}
        </Text>
      </Pressable>
      <Text className="text-center text-3xs text-muted">
        Se activará con las transferencias entre jugadores. Mientras tanto, tus saldos quedan en tu cuenta del servidor.
      </Text>
    </PushedScreen>
  );
}
