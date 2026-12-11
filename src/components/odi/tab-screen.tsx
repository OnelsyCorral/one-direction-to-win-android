import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { SlipBar } from '@/components/odi/slip-bar';

/**
 * The frame of a tab screen: one scrolling column with the app's padding, and the cupón bar
 * floating just above the tab bar. Keeping it in one place means all five tabs share the same
 * top rhythm and the cupón is in the same spot wherever a price was tapped.
 */
export function TabScreen({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-safe-offset-2 pb-safe-offset-22 gap-6"
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 px-5 pb-3">
        <SlipBar />
      </View>
    </View>
  );
}
