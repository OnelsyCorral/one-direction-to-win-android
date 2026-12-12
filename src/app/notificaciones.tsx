import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { formatDateTime } from '@/components/odi/money';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Pressable } from '@/components/pressable';
import { useOdiStore } from '@/features/odi/store/odi-store';
import type { AppNotification } from '@/features/odi/types';

const ICON: Record<AppNotification['kind'], keyof typeof Ionicons.glyphMap> = {
  bet: 'ticket-outline',
  money: 'wallet-outline',
  pick: 'locate-outline',
  account: 'person-circle-outline',
  admin: 'megaphone-outline',
};

/** The notification centre: everything the app has told them, newest first. */
export default function NotificacionesScreen() {
  const notifications = useOdiStore((s) => s.notifications);
  const markRead = useOdiStore((s) => s.markNotificationsRead);

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <PushedScreen
      title="Notificaciones"
      subtitle={unread === 0 ? 'Todo leído' : `${unread} sin leer`}
      action={
        unread > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Marcar todo como leído"
            onPress={markRead}
            className="rounded-full border border-border bg-surface px-3 py-1.5">
            <Text className="text-3xs font-semibold text-foreground">Marcar leídas</Text>
          </Pressable>
        ) : undefined
      }>
      {notifications.length === 0 ? (
        <Card>
          <View className="items-center gap-2 py-4">
            <Ionicons name="notifications-off-outline" size={22} color={accent} />
            <Text className="text-sm font-semibold text-foreground">Sin notificaciones</Text>
            <Text className="text-center text-3xs leading-4 text-muted">
              Aquí aparecerán tus apuestas, los movimientos del monedero y las respuestas del soporte.
            </Text>
          </View>
        </Card>
      ) : (
        <Card list>
          {notifications.map((item) => (
            <View key={item.id} className="flex-row items-start gap-3 py-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg bg-surface-tertiary">
                <Ionicons name={ICON[item.kind]} size={15} color={item.kind === 'pick' ? undefined : accent} />
              </View>
              <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-2">
                  <Text className="flex-1 text-xs font-semibold text-foreground" numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.read ? null : <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />}
                </View>
                <Text className="text-3xs leading-4 text-muted">{item.body}</Text>
                <Text className="text-3xs text-muted">{formatDateTime(item.at)}</Text>
              </View>
            </View>
          ))}
        </Card>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ver movimientos"
        onPress={markRead}
        style={{ backgroundColor: accent }}
        className="items-center rounded-full py-3">
        <Text className="text-xs font-bold" style={{ color: white }}>
          {unread > 0 ? 'Marcar todo como leído' : 'Todo al día'}
        </Text>
      </Pressable>

      <Text className="text-3xs leading-4 text-muted">
        Avisos de dinero y de seguridad llegan siempre; los de promociones y predicciones dependen de tus preferencias y
        llegan cuando la app esté publicada.
      </Text>
    </PushedScreen>
  );
}
