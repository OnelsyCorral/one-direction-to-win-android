import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { PushedScreen } from '@/components/odi/pushed-screen';

const ITEMS: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; tone: 'ok' | 'warn' }[] = [
  {
    icon: 'shield-checkmark-outline',
    title: 'Verificación en dos pasos',
    body: 'Activa en tu cuenta. Cada inicio de sesión pide un código además de la contraseña.',
    tone: 'ok',
  },
  {
    icon: 'finger-print-outline',
    title: 'Bloqueo biométrico',
    body: 'Se activa al publicar la app: la huella o el rostro protege la apertura del monedero.',
    tone: 'warn',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Contraseña',
    body: 'Puedes cambiarla desde el correo registrado. Nunca te pediremos la contraseña por chat.',
    tone: 'ok',
  },
  {
    icon: 'phone-portrait-outline',
    title: 'Sesiones activas',
    body: 'La lista de dispositivos y el cierre remoto llegan con la cuenta compartida.',
    tone: 'warn',
  },
];

/** What protects the account, and what still needs the shared server to be real. */
export default function SeguridadScreen() {
  const success = useThemeColor('success');
  const warning = useThemeColor('warning');
  const muted = useThemeColor('muted');

  return (
    <PushedScreen title="Seguridad" subtitle="Tu cuenta y tu dinero, protegidos">
      <View className="flex-row items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3">
        <Ionicons name="shield-checkmark" size={15} color={success} />
        <Text className="flex-1 text-3xs leading-4 text-muted">
          Las operaciones de dinero se controlan en el servidor, no solo en el teléfono: un saldo o un retiro no se
          aprueban escribiendo un valor en la app.
        </Text>
      </View>

      <Card list>
        {ITEMS.map((item) => (
          <View key={item.title} className="flex-row items-start gap-3 py-3">
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-surface-tertiary">
              <Ionicons name={item.icon} size={15} color={item.tone === 'ok' ? success : warning} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-xs font-semibold text-foreground">{item.title}</Text>
              <Text className="text-3xs leading-4 text-muted">{item.body}</Text>
            </View>
            <View
              className={
                item.tone === 'ok'
                  ? 'rounded-full border border-success/40 bg-success/10 px-2 py-0.5'
                  : 'rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5'
              }>
              <Text
                className={
                  item.tone === 'ok' ? 'text-3xs font-semibold text-success' : 'text-3xs font-semibold text-warning'
                }>
                {item.tone === 'ok' ? 'Activo' : 'Pendiente'}
              </Text>
            </View>
          </View>
        ))}
      </Card>

      <Text className="text-3xs leading-4" style={{ color: muted }}>
        Solo mayores de 18 años. Si sientes que estás perdiendo el control, el límite de depósito y el de tiempo de uso
        están en Ajustes y no se pueden saltar desde dentro de una apuesta.
      </Text>
    </PushedScreen>
  );
}
