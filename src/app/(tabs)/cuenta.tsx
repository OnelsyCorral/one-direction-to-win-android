import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';
import { Card } from '@/components/card';
import { Image } from '@/components/image';
import { AppHeader } from '@/components/odi/app-header';
import { Crest } from '@/components/odi/crest';
import { SectionHeader } from '@/components/odi/match-card';
import { formatDateTime, formatMoney } from '@/components/odi/money';
import { Pressable } from '@/components/pressable';
import { StatStrip } from '@/components/odi/stat-strip';
import { TabScreen } from '@/components/odi/tab-screen';
import { competitionFor } from '@/features/odi/seed';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency } from '@/features/odi/types';
import lionInsight from '@/assets/images/brand/lion-insight.png';
import { useNav } from '@/lib/nav';

const WALLETS: { currency: Currency; icon: 'trophy' | 'wallet'; label: string }[] = [
  { currency: 'CUP', icon: 'trophy', label: 'Monedero CUP' },
  { currency: 'USD', icon: 'wallet', label: 'Monedero USD' },
];

const ACTIONS: { id: string; label: string; icon: keyof typeof Ionicons.glyphMap; route: string }[] = [
  { id: 'deposit', label: 'Recargar', icon: 'add-circle-outline', route: '/billetera/recargar' },
  { id: 'withdraw', label: 'Retirar', icon: 'arrow-up-circle-outline', route: '/billetera/retirar' },
  { id: 'transfer', label: 'Transferir', icon: 'swap-horizontal-outline', route: '/billetera/transferir' },
  { id: 'history', label: 'Movimientos', icon: 'receipt-outline', route: '/billetera/movimientos' },
];

const TILES: { id: string; title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap; route: string }[] = [
  { id: 'profile', title: 'Perfil', subtitle: 'Datos personales', icon: 'person-outline', route: '/perfil' },
  { id: 'notifications', title: 'Notificaciones', subtitle: 'Preferencias', icon: 'notifications-outline', route: '/notificaciones' },
  { id: 'security', title: 'Seguridad', subtitle: 'Verificación en 2 pasos activa', icon: 'shield-checkmark-outline', route: '/seguridad' },
  { id: 'settings', title: 'Ajustes', subtitle: 'Ajustes de la app', icon: 'settings-outline', route: '/ajustes' },
];

const BET_STATUS = {
  pending: { label: 'Pendiente', className: 'border-border bg-surface-tertiary', text: 'text-muted' },
  won: { label: 'Ganada', className: 'border-success/40 bg-success/10', text: 'text-success' },
  lost: { label: 'Perdida', className: 'border-danger/40 bg-danger/10', text: 'text-danger' },
  void: { label: 'Anulada', className: 'border-border bg-surface-tertiary', text: 'text-muted' },
} as const;

/** Mi cuenta: who they are, the two wallets, the plan, and the record. */
export default function CuentaScreen() {
  const nav = useNav();
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const success = useThemeColor('success');
  const muted = useThemeColor('muted');

  const profile = useOdiStore((s) => s.profile);
  const balances = useOdiStore((s) => s.balances);
  const subscription = useOdiStore((s) => s.subscription);
  const plans = useOdiStore((s) => s.plans);
  const bets = useOdiStore((s) => s.bets);

  const plan = subscription ? plans.find((p) => p.id === subscription.planID) : undefined;
  const settled = bets.filter((b) => b.status === 'won' || b.status === 'lost');
  const won = bets.filter((b) => b.status === 'won').length;
  const winRate = settled.length === 0 ? '—' : `${Math.round((won / settled.length) * 100)}%`;
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

  return (
    <TabScreen>
      <AppHeader />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ver perfil"
        onPress={() => nav.push('/perfil')}
        className="overflow-hidden rounded-2xl border border-border bg-surface">
        <View className="flex-row items-start gap-3 p-4">
          <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: accent }}>
            <Text className="text-lg font-bold" style={{ color: white }}>
              {initials}
            </Text>
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-xl font-bold text-foreground">
              {profile.firstName} {profile.lastName}
            </Text>
            <Text className="text-3xs text-muted">
              ID {profile.id} · {profile.country}
            </Text>
            {profile.verified ? (
              <View className="flex-row items-center gap-1 self-start rounded-full border border-success/40 bg-success/10 px-2 py-0.5">
                <Ionicons name="checkmark-circle" size={10} color={success} />
                <Text className="text-3xs font-semibold text-success">Verificado</Text>
              </View>
            ) : null}
          </View>
          <Image source={lionInsight} className="h-20 w-20" contentFit="contain" accessibilityLabel="" />
        </View>
        <StatStrip
          stats={[
            { value: String(bets.length), label: 'Apuestas' },
            { value: String(won), label: 'Ganadas' },
            { value: winRate, label: 'Acierto' },
          ]}
        />
      </Pressable>

      <View className="gap-3">
        <SectionHeader title="Saldos del monedero" onSeeAll={() => nav.push('/billetera/movimientos')} />
        <View className="gap-2">
          {WALLETS.map((wallet) => (
            <Pressable
              key={wallet.currency}
              accessibilityRole="button"
              accessibilityLabel={`${wallet.label}, ${formatMoney(balances[wallet.currency], wallet.currency)}`}
              onPress={() => nav.push('/billetera/movimientos')}
              className="flex-row items-center gap-3 rounded-xl border border-border bg-surface p-3">
              <View
                className="h-9 w-9 items-center justify-center rounded-lg"
                style={{ backgroundColor: accent }}>
                <Ionicons name={wallet.icon} size={17} color={white} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-3xs uppercase tracking-wide text-muted">{wallet.label}</Text>
                <Text className="text-lg font-bold tabular-nums text-foreground">
                  {formatMoney(balances[wallet.currency], wallet.currency)} {wallet.currency}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color={accent} />
            </Pressable>
          ))}
        </View>
        <View className="flex-row gap-2">
          {ACTIONS.map((action) => (
            <Pressable
              key={action.id}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={() => nav.push(action.route as never)}
              className="flex-1 items-center gap-1.5 rounded-xl border border-border bg-surface-secondary py-3">
              <Ionicons name={action.icon} size={19} color={accent} />
              <Text className="text-3xs font-medium text-foreground">{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={plan ? `Suscripción ${plan.name}. Gestionar` : 'Ver planes'}
        onPress={() => nav.push('/planes')}
        className="overflow-hidden rounded-2xl border border-accent/40 bg-surface-secondary">
        <View className="flex-row items-center gap-3 p-4">
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="diamond" size={12} color={accent} />
              <Text className="text-3xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
                Suscripción activa
              </Text>
            </View>
            <Text className="text-lg font-bold text-foreground">{plan ? plan.name : 'Sin plan'}</Text>
            <Text className="text-3xs text-muted" numberOfLines={2}>
              {plan ? plan.tagline : 'Activa un plan para abrir análisis expertos.'}
            </Text>
            <Text className="text-3xs text-muted">
              {subscription ? `Vence el ${formatDateTime(subscription.expiresAt)}` : 'Sin suscripción activa'}
            </Text>
          </View>
          <View className="items-center gap-2">
            <Image source={lionInsight} className="h-16 w-16" contentFit="contain" accessibilityLabel="" />
            <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: accent }}>
              <Text className="text-3xs font-bold" style={{ color: white }}>
                Gestionar
              </Text>
            </View>
          </View>
        </View>
      </Pressable>

      <View className="gap-2">
        {TILES.map((tile) => (
          <Pressable
            key={tile.id}
            accessibilityRole="button"
            accessibilityLabel={tile.title}
            onPress={() => nav.push(tile.route as never)}
            className="flex-row items-center gap-3 rounded-xl border border-border bg-surface p-3">
            <View className="h-9 w-9 items-center justify-center rounded-lg bg-surface-tertiary">
              <Ionicons name={tile.icon} size={17} color={accent} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground">{tile.title}</Text>
              <Text className="text-3xs text-muted">{tile.subtitle}</Text>
            </View>
            <Ionicons name="arrow-forward" size={14} color={muted} />
          </Pressable>
        ))}
      </View>

      <View className="gap-3">
        <SectionHeader title="Historial de apuestas" onSeeAll={() => nav.push('/apuestas')} />
        <Card list>
          {bets.slice(0, 5).map((bet) => {
            const status = BET_STATUS[bet.status];
            const competition = competitionFor(bet.selections[0]?.competitionID ?? 'ucl');
            return (
              <View key={bet.id} className="flex-row items-center gap-2.5 py-3">
                <Crest text={competition.short} size="sm" />
                <View className="flex-1 gap-0.5">
                  <Text className="text-xs font-semibold text-foreground" numberOfLines={1}>
                    {bet.selections[0]?.matchLabel ?? 'Combinada'}
                  </Text>
                  <Text className="text-3xs text-muted" numberOfLines={1}>
                    {bet.selections.length === 1 ? bet.selections[0]?.selection : `${bet.selections.length} selecciones`} ·{' '}
                    {formatDateTime(bet.placedAt)}
                  </Text>
                </View>
                <View className={status.className + ' rounded-full border px-2 py-0.5'}>
                  <Text className={status.text + ' text-3xs font-bold'}>{status.label}</Text>
                </View>
                <Text className="w-10 text-right text-xs font-bold tabular-nums text-foreground">
                  {bet.totalOdds.toFixed(2)}
                </Text>
              </View>
            );
          })}
        </Card>
      </View>
    </TabScreen>
  );
}
