import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { formatDateTime, formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Segmented } from '@/components/segmented';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency, SubscriptionPlan } from '@/features/odi/types';

const OPTIONS: Currency[] = ['CUP', 'USD'];

function PlanCard({
  plan,
  current,
  currency,
  onChoose,
}: {
  plan: SubscriptionPlan;
  current: boolean;
  currency: Currency;
  onChoose: () => void;
}) {
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const price = currency === 'CUP' ? plan.priceCUP : plan.priceUSD;

  return (
    <Card>
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-base font-bold text-foreground">{plan.name}</Text>
            {current ? (
              <View className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5">
                <Text className="text-3xs font-semibold text-success">Activo</Text>
              </View>
            ) : null}
          </View>
          <Text className="text-3xs leading-4 text-muted">{plan.tagline}</Text>
        </View>
        <View className="items-end">
          <Text className="text-lg font-bold tabular-nums text-foreground">
            {formatMoney(price, currency)}
          </Text>
          <Text className="text-3xs text-muted">{currency} · {plan.days} días</Text>
        </View>
      </View>

      <View className="gap-1.5">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="checkmark-circle" size={12} color={success} />
          <Text className="text-3xs text-muted">
            {plan.analyses === null ? 'Análisis ilimitados' : `${plan.analyses} análisis expertos`}
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="checkmark-circle" size={12} color={success} />
          <Text className="text-3xs text-muted">Acceso a los {plan.days} días completos desde la activación</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Activar ${plan.name} por ${formatMoney(price, currency)} ${currency}`}
        onPress={onChoose}
        style={current ? undefined : { backgroundColor: accent }}
        className={
          current
            ? 'items-center rounded-full border border-border py-3'
            : 'items-center rounded-full py-3'
        }>
        <Text
          className={current ? 'text-xs font-semibold text-muted' : 'text-xs font-bold'}
          style={current ? undefined : { color: white }}>
          {current ? 'Ya está activo' : `Activar ${plan.name}`}
        </Text>
      </Pressable>
    </Card>
  );
}

/** The three plans, unchanged from the agreed prices and limits. */
export default function PlanesScreen() {
  const plans = useOdiStore((s) => s.plans);
  const subscription = useOdiStore((s) => s.subscription);
  const subscribe = useOdiStore((s) => s.subscribe);
  const balances = useOdiStore((s) => s.balances);

  const accent = useThemeColor('accent');
  const muted = useThemeColor('muted');
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');

  const [currency, setCurrency] = useState<Currency>('CUP');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const activePlan = subscription ? plans.find((p) => p.id === subscription.planID) : undefined;
  const remaining = subscription && activePlan && activePlan.analyses !== null
    ? Math.max(0, activePlan.analyses - subscription.analysesUsed)
    : null;

  const [sending, setSending] = useState(false);

  async function choose(plan: SubscriptionPlan) {
    if (sending) return;
    setSending(true);
    const result = await subscribe(plan.id, currency);
    setSending(false);
    setMessage({ ok: result.ok, text: result.message });
    if (result.ok) {
      Presets.System.notificationSuccess();
      return;
    }
    Presets.System.notificationWarning();
  }

  return (
    <PushedScreen title="Planes" subtitle="Cuotas idénticas en CUP y USD, según el plan">
      <Card>
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-muted">Tu plan</Text>
          <Text className="text-sm font-bold text-foreground">{activePlan?.name ?? 'Sin plan'}</Text>
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-3xs text-muted">Vence</Text>
          <Text className="text-3xs text-foreground">
            {subscription ? formatDateTime(subscription.expiresAt) : 'Activa un plan para empezar'}
          </Text>
        </View>
        {remaining !== null ? (
          <View className="flex-row items-center justify-between">
            <Text className="text-3xs text-muted">Análisis restantes</Text>
            <Text className="text-3xs font-semibold" style={{ color: remaining === 0 ? warning : success }}>
              {remaining === 0 ? 'Agotados' : `${remaining}`}
            </Text>
          </View>
        ) : null}
      </Card>

      <View className="gap-2">
        <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">Pagar con</Text>
        <Segmented values={OPTIONS} labels={['CUP', 'USD']} value={currency} onChange={setCurrency} />
        <Text className="text-3xs text-muted">
          Disponible: {formatMoney(balances[currency], currency)} {currency}
        </Text>
      </View>

      {message ? (
        <View
          className={
            message.ok
              ? 'flex-row items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3'
              : 'flex-row items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3'
          }>
          <Ionicons name={message.ok ? 'checkmark-circle' : 'alert-circle'} size={14} color={message.ok ? success : undefined} />
          <Text className={message.ok ? 'flex-1 text-3xs leading-4 text-success' : 'flex-1 text-3xs leading-4 text-danger'}>
            {message.text}
          </Text>
        </View>
      ) : null}

      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          currency={currency}
          current={plan.id === subscription?.planID}
          onChoose={() => choose(plan)}
        />
      ))}

      <Text className="text-3xs leading-4" style={{ color: accent }}>
        El plan se paga con el saldo de tu monedero y se descuenta al instante, con su movimiento en el historial. Los
        precios y límites no cambian: Starter 30 días, Pro 60 días, Elite 90 días con análisis ilimitados.
      </Text>
      <Text className="text-center text-3xs" style={{ color: muted }}>
        Solo mayores de 18 años. Juega con responsabilidad.
      </Text>
    </PushedScreen>
  );
}
