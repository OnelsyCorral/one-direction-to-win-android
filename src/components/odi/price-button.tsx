import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Pressable } from '@/components/pressable';
import { cn } from '@/lib/cn';

type PriceButtonProps = {
  /** The market outcome label: 1 / X / 2 / Más 2.5. */
  label: string;
  /** Decimal price; the button shows an em dash when unavailable. */
  price: number;
  available?: boolean;
  selected?: boolean;
  onPress: () => void;
  size?: 'row' | 'tile';
  className?: string;
};

/**
 * One price, as a button. This is the app's core tap: it appears in the 1/X/2 strip of every
 * match card and in the full market list, so it carries the first half of the signature
 * moment — the press scales the pill, the selection fills it electric blue, and a haptic
 * confirms the price landed in the cupón.
 */
export function PriceButton({
  label,
  price,
  available = true,
  selected = false,
  onPress,
  size = 'row',
  className,
}: PriceButtonProps) {
  const white = useThemeColor('accent-foreground');
  const foreground = useThemeColor('foreground');
  const [pressed, setPressed] = useState(false);

  const disabled = !available || price <= 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}${disabled ? ', sin cuota' : `, cuota ${price.toFixed(2)}`}`}
      accessibilityState={{ selected, disabled }}
      isDisabled={disabled}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        if (disabled) return;
        Presets.System.selection();
        onPress();
      }}
      className={cn(
        'flex-1 items-center justify-center gap-0.5 rounded-lg border px-1',
        size === 'row' ? 'min-h-12 py-1.5' : 'min-h-10 py-1',
        selected ? 'border-accent bg-accent' : 'border-border bg-surface-tertiary',
        disabled ? 'opacity-45' : 'opacity-100',
        pressed ? 'scale-95' : 'scale-100',
        className,
      )}>
      <Text
        className={cn('text-3xs font-medium', selected ? 'text-foreground/80' : 'text-muted')}
        numberOfLines={1}>
        {label}
      </Text>
      <Text
        className="text-sm font-bold tabular-nums"
        style={{ color: selected ? white : foreground }}
        numberOfLines={1}>
        {disabled ? '—' : price.toFixed(2)}
      </Text>
    </Pressable>
  );
}
