import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect, useState } from 'react';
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

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const success = useThemeColor('success');
  const danger = useThemeColor('danger');
  const muted = useThemeColor('muted');
  const warning = useThemeColor('warning');

  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  // The account arrives from the server a moment after the screen opens.
  useEffect(() => {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setEmail(profile.email);
  }, [profile.firstName, profile.lastName, profile.email]);

  async function save() {
    if (saving) return;
    setSaving(true);
    const outcome = await updateProfile({ firstName, lastName, email });
    setSaving(false);
    setResult({ ok: outcome.ok, text: outcome.message });
  }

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
        value={firstName}
        onChangeText={(value) => {
          setFirstName(value);
          setResult(null);
        }}
      />
      <Field
        label="Apellidos"
        value={lastName}
        onChangeText={(value) => {
          setLastName(value);
          setResult(null);
        }}
      />
      <Field
        label="Correo"
        value={email}
        keyboardType="email-address"
        onChangeText={(value) => {
          setEmail(value);
          setResult(null);
        }}
        hint="El cambio de correo de acceso se gestiona aparte, con verificación."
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

      {result ? (
        <View
          className={
            result.ok
              ? 'flex-row items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-3'
              : 'flex-row items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3'
          }>
          <Ionicons name={result.ok ? 'checkmark-circle' : 'alert-circle'} size={14} color={result.ok ? success : danger} />
          <Text className={result.ok ? 'flex-1 text-3xs leading-4 text-success' : 'flex-1 text-3xs leading-4 text-danger'}>
            {result.text}
          </Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Guardar cambios del perfil"
        onPress={save}
        style={{ backgroundColor: accent }}
        className="items-center rounded-full py-3.5">
        <Text className="text-sm font-bold" style={{ color: white }}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Text>
      </Pressable>

      <Text className="text-center text-3xs leading-4" style={{ color: muted }}>
        Tus datos se guardan en tu cuenta y te acompañan en cualquier teléfono o dispositivo donde entres.
      </Text>
    </PushedScreen>
  );
}
