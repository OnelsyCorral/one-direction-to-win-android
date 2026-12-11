import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Eyebrow, PushedScreen } from '@/components/odi/pushed-screen';
import { Pressable } from '@/components/pressable';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { confirmDelete } from '@/lib/confirm';

const RULES: { title: string; body: string }[] = [
  { title: 'Mayores de 18 años', body: 'La cuenta se bloquea si la verificación de edad no coincide con los datos.' },
  { title: 'Cuotas con margen real', body: 'Se muestran las cuotas del proveedor, sin inflarlas ni inventar partidos.' },
  { title: 'Retiro cada 24 horas', body: 'Una extracción al día, en cualquiera de las dos monedas.' },
  { title: 'Dinero bajo revisión', body: 'Una recarga o un retiro no se dan por hechos hasta que el equipo los resuelve.' },
];

/** App settings and the honest account of the rules the app cannot change from the phone. */
export default function AjustesScreen() {
  const resetDemo = useOdiStore((s) => s.resetDemo);
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  const danger = useThemeColor('danger');

  return (
    <PushedScreen title="Ajustes" subtitle="Preferencias, reglas y datos locales">
      <View className="gap-2">
        <Eyebrow>Reglas de la plataforma</Eyebrow>
        <Card list>
          {RULES.map((rule) => (
            <View key={rule.title} className="flex-row items-start gap-2.5 py-3">
              <Ionicons name="information-circle-outline" size={15} color={accent} />
              <View className="flex-1 gap-0.5">
                <Text className="text-xs font-semibold text-foreground">{rule.title}</Text>
                <Text className="text-3xs leading-4 text-muted">{rule.body}</Text>
              </View>
            </View>
          ))}
        </Card>
      </View>

      <View className="gap-2">
        <Eyebrow>Datos en este dispositivo</Eyebrow>
        <Text className="text-3xs leading-4" style={{ color: muted }}>
          Saldos, apuestas, movimientos y notificaciones se guardan en el teléfono hasta que la app se conecte al
          servidor compartido. Borrar los datos locales devuelve la app a su estado inicial con los saldos de ejemplo.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Borrar datos locales"
          onPress={() =>
            confirmDelete({
              title: '¿Borrar los datos locales?',
              message: 'Se eliminan apuestas, movimientos y cambios de perfil de este teléfono. No se puede deshacer.',
              confirmLabel: 'Borrar',
              onConfirm: resetDemo,
            })
          }
          className="flex-row items-center justify-center gap-2 rounded-full border border-danger/40 bg-danger/10 py-3">
          <Ionicons name="trash-outline" size={15} color={danger} />
          <Text className="text-xs font-bold text-danger">Borrar datos locales</Text>
        </Pressable>
      </View>

      <Card>
        <Text className="text-xs font-semibold text-foreground">One Direction To Win</Text>
        <Text className="text-3xs text-muted">Versión 1.0.0 · Motor multideporte con cuotas reales</Text>
        <Text className="text-3xs text-muted">
          Soporte: soporte@onedirectiontowin.app · Responde el equipo, no un bot de ventas.
        </Text>
      </Card>
    </PushedScreen>
  );
}
