import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Card } from '@/components/card';
import { formatDay } from '@/components/odi/money';
import { PushedScreen } from '@/components/odi/pushed-screen';
import { Pressable } from '@/components/pressable';
import { useOdiStore } from '@/features/odi/store/odi-store';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address';
  editable?: boolean;
  hint?: string;
};

function Field({ label, value, onChangeText, keyboardType = 'default', editable = true, hint }: FieldProps) {
  const muted = useThemeColor('muted');
  const accent = useThemeColor('accent');
  return (
    <View className="gap-1.5">
      <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">{label}</Text>
      <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
          accessibilityLabel={label}
          placeholderTextColor={muted}
          className="flex-1 py-3 text-sm leading-none text-foreground"
        />
        {editable ? null : <Ionicons name="lock-closed-outline" size={13} color={accent} />}
      </View>
      {hint ? <Text className="text-3xs text-muted">{hint}</Text> : null}
    </View>
  );
}

/** Personal data. The account ID, country and join date are fixed; the rest is editable. */
export default function PerfilScreen() {
  const profile = useOdiStore((s) => s.profile);
  const updateProfile = useOdiStore((s) => s.updateProfile);

  const success = useThemeColor('success');
  const muted = useThemeColor('muted');
  const warning = useThemeColor('warning');
  const [saved, setSaved] = useState(false);

  return (
    <PushedScreen title="Perfil" subtitle="Los datos de tu cuenta">
      <Card>
        <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-accent">
          <Text className="text-base font-bold text-accent-foreground">
            {profile.firstName.charAt(0)}
            {profile.lastName.charAt(0)}
          </Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="text-sm font-bold text-foreground">
            {profile.firstName} {profile.lastName}
          </Text>
          <Text className="text-3xs text-muted">@{profile.username}</Text>
          <Text className="text-3xs text-muted">
            ID {profile.id} · {profile.country} · desde {formatDay(profile.joinedAt)}
          </Text>
        </View>
        {profile.verified ? (
          <View className="flex-row items-center gap-1 rounded-full border border-success/40 bg-success/10 px-2 py-0.5">
            <Ionicons name="checkmark-circle" size={10} color={success} />
            <Text className="text-3xs font-semibold text-success">Verificado</Text>
          </View>
        ) : (
          <View className="flex-row items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5">
            <Ionicons name="time-outline" size={10} color={warning} />
            <Text className="text-3xs font-semibold text-warning">Sin verificar</Text>
          </View>
        )}
        </View>
      </Card>

      <Field
        label="Nombre"
        value={profile.firstName}
        onChangeText={(value) => {
          updateProfile({ firstName: value });
          setSaved(true);
        }}
      />
      <Field
        label="Apellidos"
        value={profile.lastName}
        onChangeText={(value) => {
          updateProfile({ lastName: value });
          setSaved(true);
        }}
      />
      <Field
        label="Correo"
        value={profile.email}
        keyboardType="email-address"
        onChangeText={(value) => {
          updateProfile({ email: value });
          setSaved(true);
        }}
      />
      <Field
        label="Usuario"
        value={profile.username}
        editable={false}
        onChangeText={() => undefined}
        hint="El nombre de usuario y el ID no se pueden cambiar."
      />
      <Field
        label="País"
        value={profile.country}
        editable={false}
        onChangeText={() => undefined}
        hint="Se fija con la verificación de identidad."
      />

      {saved ? (
        <View className="flex-row items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-3">
          <Ionicons name="checkmark-circle" size={14} color={success} />
          <Text className="flex-1 text-3xs leading-4 text-success">
            Cambios guardados en este dispositivo.
          </Text>
        </View>
      ) : null}

      <Text className="text-center text-3xs leading-4" style={{ color: muted }}>
        Tus datos viajarán con tu cuenta cuando la app se conecte al servidor compartido.
      </Text>
    </PushedScreen>
  );
}
