import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Eyebrow, PushedScreen } from '@/components/odi/pushed-screen';
import { Pressable } from '@/components/pressable';
import { useAuth } from '@/features/auth/use-auth';
import { confirmDelete } from '@/lib/confirm';
import { useNav } from '@/lib/nav';

const RULES: { title: string; body: string }[] = [
  { title: 'Mayores de 18 años', body: 'La cuenta se bloquea si la verificación de edad no coincide con los datos.' },
  { title: 'Cuotas con margen real', body: 'Se muestran las cuotas del proveedor, sin inflarlas ni inventar partidos.' },
  { title: 'Retiro cada 24 horas', body: 'Una extracción al día, en cualquiera de las dos monedas.' },
  { title: 'Dinero bajo revisión', body: 'Una recarga o un retiro no se dan por hechos hasta que el equipo los resuelve.' },
];

/** App settings and the honest account of the rules the app cannot change from the phone. */
export default function AjustesScreen() {
  const { user, signOut } = useAuth();
  const nav = useNav();
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  const danger = useThemeColor('danger');

  return (
    <PushedScreen title="Ajustes" subtitle="Preferencias, reglas y tu sesión">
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
        <Eyebrow>Tu cuenta</Eyebrow>
        <Text className="text-3xs leading-4" style={{ color: muted }}>
          Sesión iniciada como {user?.email ?? 'tu cuenta'}. Tus saldos, apuestas y movimientos están en el servidor:
          puedes cerrar sesión y volver a entrar desde este teléfono o desde otro sin perder nada.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          onPress={() =>
            confirmDelete({
              title: '¿Cerrar sesión?',
              message: 'La cuenta y sus saldos se conservan. Solo saldrás de este dispositivo.',
              confirmLabel: 'Cerrar sesión',
              onConfirm: async () => {
                await signOut();
                nav.replace('/entrar');
              },
            })
          }
          className="flex-row items-center justify-center gap-2 rounded-full border border-danger/40 bg-danger/10 py-3">
          <Ionicons name="log-out-outline" size={15} color={danger} />
          <Text className="text-xs font-bold text-danger">Cerrar sesión</Text>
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
