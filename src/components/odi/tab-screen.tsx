import type { ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';

import { SlipBar } from '@/components/odi/slip-bar';

/**
 * The native tab bar draws OVER the screen, so an absolutely placed bar at bottom-0 sits
 * behind it. The bar clears it with the platform's own tab-bar height on top of the safe
 * area: iOS' 49pt + inset, Android's 80dp nav bar.
 */
const BAR_CLEARANCE = Platform.OS === 'ios' ? 'bottom-safe-offset-14' : 'bottom-safe-offset-20';
/** The scroll's bottom padding leaves room for the floating cupón bar, so it never covers the last row. */
const CONTENT_BOTTOM = Platform.OS === 'ios' ? 'pb-safe-offset-32' : 'pb-safe-offset-40';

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
        contentContainerClassName={`px-5 pt-safe-offset-2 ${CONTENT_BOTTOM} gap-6`}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <View className={`absolute left-0 right-0 px-5 ${BAR_CLEARANCE}`}>
        <SlipBar />
      </View>
    </View>
  );
}
