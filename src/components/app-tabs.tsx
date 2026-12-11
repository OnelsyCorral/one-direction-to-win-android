import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useThemeColor } from 'heroui-native';

/**
 * The app's five sections, as the native tab bar. The selected tint is the brand's electric
 * blue (never the iOS default blue), and the bar sits on the near-black page so it reads as
 * a floating dark panel under the content.
 *
 * `disableAutomaticContentInsets` on EVERY Trigger is required: without it expo-router adds a
 * second native inset on top of the safe-area utility classes each screen already carries,
 * which double-counts the status bar and the home indicator.
 */
export default function AppTabs() {
  const accent = useThemeColor('accent');
  const background = useThemeColor('background');

  return (
    <NativeTabs backgroundColor={background} tintColor={accent}>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="deportes" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Deportes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="soccerball" md="sports_soccer" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="directo" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>En directo</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="dot.radiowaves.left.and.right" md="sensors" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="predicciones" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Predicciones</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="target" md="target" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="cuenta" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label>Mi cuenta</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.fill" md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
