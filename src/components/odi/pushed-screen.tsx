import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { useNav } from '@/lib/nav';

type PushedScreenProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Right-side action in the title row. */
  action?: ReactNode;
};

/**
 * The frame of every pushed screen: its own round back control above the title (the stack
 * has no header), then the content in the same safe-area padding the tabs use. Keeping this
 * in one place means every secondary screen pads and titles itself identically.
 */
export function PushedScreen({ title, subtitle, children, action }: PushedScreenProps) {
  const nav = useNav();
  const muted = useThemeColor('muted');
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-4 gap-5"
      keyboardShouldPersistTaps="handled">
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={() => nav.back()}
          className="h-9 w-9 items-center justify-center rounded-full border border-border bg-surface">
          <Ionicons name="chevron-back" size={18} color={muted} />
        </Pressable>
        {action}
      </View>
      <View className="gap-1">
        <Text className="text-2xl font-bold text-foreground">{title}</Text>
        {subtitle ? <Text className="text-sm leading-5 text-muted">{subtitle}</Text> : null}
      </View>
      {children}
    </ScrollView>
  );
}

/** The small uppercase label above a block inside a card. */
export function Eyebrow({ children }: { children: string }) {
  return <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">{children}</Text>;
}
