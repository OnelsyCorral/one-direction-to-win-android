import { Text, View } from 'react-native';

import { cn } from '@/lib/cn';

const SIZES = {
  xs: { box: 'h-5 w-5', text: 'text-2xs' },
  sm: { box: 'h-7 w-7', text: 'text-xs' },
  md: { box: 'h-9 w-9', text: 'text-sm' },
  lg: { box: 'h-12 w-12', text: 'text-lg' },
} as const;

type CrestProps = {
  /** Club or competition initials — two or three letters. */
  text: string;
  size?: keyof typeof SIZES;
  /** Round like a club badge (default) or squared like a league tile. */
  shape?: 'round' | 'square';
  className?: string;
};

/**
 * A monogram badge — the app's own stand-in for a club or league crest. Every crest in the
 * reference designs belongs to a third-party trademark, so the app draws initials in its own
 * blue palette instead: consistent, honest and legible at 20 pt.
 */
export function Crest({ text, size = 'sm', shape = 'round', className }: CrestProps) {
  const s = SIZES[size];
  return (
    <View
      className={cn(
        'items-center justify-center border border-border bg-surface-tertiary',
        shape === 'round' ? 'rounded-full' : 'rounded-lg',
        s.box,
        className,
      )}>
      <Text className={cn('font-bold tracking-tight text-accent', s.text)}>{text}</Text>
    </View>
  );
}
