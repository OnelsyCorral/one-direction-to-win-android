import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { selectTotalOdds, useOdiStore } from '@/features/odi/store/odi-store';
import { fadeIn, fadeOut, reflow, timing } from '@/lib/motion';
import { useNav } from '@/lib/nav';

/**
 * The cupón bar. It rises from behind the tab bar the moment the first price is tapped and
 * welcomes every added selection with a short settle, so the cupón answers each tap. Tap it
 * to open the full cupón. Every screen keeps its bottom padding clear for exactly this height.
 */
export function SlipBar() {
  const slip = useOdiStore((s) => s.slip);
  const nav = useNav();
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const total = selectTotalOdds(slip);
  const settle = useSharedValue(1);

  useEffect(() => {
    settle.set(1.03);
    settle.set(withTiming(1, timing.enter));
  }, [total, settle]);

  const settleStyle = useAnimatedStyle(() => ({ transform: [{ scale: settle.get() }] }));

  if (slip.length === 0) return null;

  return (
    <Animated.View entering={fadeIn} exiting={fadeOut} layout={reflow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Cupón, ${slip.length} selecciones, cuota total ${total.toFixed(2)}`}
        onPress={() => nav.push('/cupon')}
        className="flex-row items-center gap-3 rounded-2xl border border-accent/40 bg-surface-secondary p-2.5">
        <View className="h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: accent }}>
          <Ionicons name="receipt" size={17} color={white} />
          <View className="absolute -right-1 -top-1 h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1">
            <Text className="text-3xs font-bold text-white">{slip.length}</Text>
          </View>
        </View>
        <Animated.View style={settleStyle} className="flex-1">
          <Text className="text-2xs text-muted">
            {slip.length === 1 ? '1 selección' : `${slip.length} selecciones`}
          </Text>
          <Text className="text-sm font-bold tabular-nums text-foreground">
            Cuota total {total.toFixed(2)}
          </Text>
        </Animated.View>
        <View className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5" style={{ backgroundColor: accent }}>
          <Text className="text-xs font-bold" style={{ color: white }}>
            Ver cupón
          </Text>
          <Ionicons name="arrow-forward" size={13} color={white} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
