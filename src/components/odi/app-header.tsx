import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Image } from '@/components/image';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { formatMoney } from '@/components/odi/money';
import logo from '@/assets/images/brand/logo.png';

/**
 * The screen header every tab carries: the 1D wordmark on the left and the two-wallet
 * balance pill on the right. It is the app's constant — the money is always one glance
 * away, which is what makes the five tabs read as one product instead of five screens.
 * It scrolls with the content (the tab bar is the only fixed chrome).
 */
export function AppHeader() {
  const balances = useOdiStore((s) => s.balances);
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  const foreground = useThemeColor('foreground');

  return (
    <View className="flex-row items-center justify-between">
      <Image source={logo} className="h-6 w-36" contentFit="contain" accessibilityLabel="One Direction To Win" />
      <View className="flex-row items-center rounded-full border border-border bg-surface-secondary px-3 py-1.5">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="trophy" size={14} color={accent} />
          <View>
            <Text className="text-3xs font-medium uppercase tracking-wider text-muted">CUP</Text>
            <Text className="text-xs font-semibold text-foreground">{formatMoney(balances.CUP, 'CUP')}</Text>
          </View>
        </View>
        <View className="mx-2.5 h-6 w-px bg-border" />
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="wallet" size={14} color={accent} />
          <View>
            <Text className="text-3xs font-medium uppercase tracking-wider text-muted">USD</Text>
            <Text className="text-xs font-semibold text-foreground">{formatMoney(balances.USD, 'USD')}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

type SearchFieldProps = {
  value?: string;
  onPress: () => void;
  placeholder?: string;
};

/** The search pill under the header — on every tab it opens the shared search screen. */
export function SearchField({ value, onPress, placeholder = 'Buscar equipos, ligas o competiciones…' }: SearchFieldProps) {
  const muted = useThemeColor('muted');
  return (
    <Pressable
      accessibilityRole="search"
      accessibilityLabel="Buscar"
      onPress={onPress}
      className="flex-row items-center gap-2.5 rounded-xl border border-border bg-surface-secondary px-3.5 py-3">
      <Ionicons name="search" size={17} color={muted} />
      <Text className="flex-1 text-sm text-muted" numberOfLines={1}>
        {value ? value : placeholder}
      </Text>
    </Pressable>
  );
}
