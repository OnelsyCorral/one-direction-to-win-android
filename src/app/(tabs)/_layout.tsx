import AppTabs from '@/components/app-tabs';

/**
 * The tab shell. The five sections live in this group and are rendered by the native tab
 * bar; every other route is a sibling of the group, pushed above the tabs by the root stack
 * and drawing its own back control.
 */
export default function TabsLayout() {
  return <AppTabs />;
}
