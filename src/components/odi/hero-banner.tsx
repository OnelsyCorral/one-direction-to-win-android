import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from 'heroui-native';
import type { ImageSourcePropType } from 'react-native';
import { Text, View } from 'react-native';

import { Image } from '@/components/image';
import { Pressable } from '@/components/pressable';
import { HeroGradient } from '@/constants/theme';
import { cn } from '@/lib/cn';

type HeroBannerProps = {
  eyebrow: string;
  eyebrowSymbol: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  action: string;
  onPress: () => void;
  art: ImageSourcePropType;
  /** Tighter copy block for a two-line headline (the reference hero is 160 pt tall). */
  className?: string;
};

/**
 * The gradient hero every tab opens on: eyebrow + headline + one line of copy + a pill
 * action, with the tab's lion artwork bleeding off the right edge and fading into the card.
 * The gradient runs navy (left, under the words) → electric blue (right, behind the art),
 * exactly as the reference screens do, so the artwork sits in the light rather than on a
 * flat panel.
 */
export function HeroBanner({ eyebrow, eyebrowSymbol, title, body, action, onPress, art, className }: HeroBannerProps) {
  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');

  return (
    <View className={cn('overflow-hidden rounded-2xl border border-accent/25 bg-surface-secondary', className)}>
      <LinearGradient
        colors={[...HeroGradient]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', inset: 0 }}
      />
      <Image
        source={art}
        className="absolute right-0 h-full w-52"
        contentFit="contain"
        contentPosition="right"
        accessibilityIgnoresInvertColors
      />
      <View className="w-3/5 gap-2 p-4">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name={eyebrowSymbol} size={13} color={white} />
          <Text className="text-2xs font-semibold uppercase tracking-wide text-foreground/85">{eyebrow}</Text>
        </View>
        <Text className="text-xl font-bold leading-6 text-foreground">{title}</Text>
        <Text className="text-xs leading-4 text-foreground/75">{body}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={{ backgroundColor: accent }}
          className="flex-row items-center gap-2 self-start rounded-full px-4 py-2">
          <Text className="text-xs font-semibold" style={{ color: white }}>
            {action}
          </Text>
          <Ionicons name="arrow-forward" size={14} color={white} />
        </Pressable>
      </View>
    </View>
  );
}
