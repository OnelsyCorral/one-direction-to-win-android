import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from 'heroui-native';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { Presets } from 'react-native-pulsar';

import { Card } from '@/components/card';
import { Pressable } from '@/components/pressable';
import { useAuth } from '@/features/auth/use-auth';
import { useNav } from '@/lib/nav';

type Mode = 'signin' | 'signup' | 'recover' | 'reset';

const TITLES: Record<Mode, { title: string; subtitle: string }> = {
  signin: { title: 'Entrar', subtitle: 'Tu cuenta, tus saldos y tus apuestas en cualquier dispositivo.' },
  signup: { title: 'Crear cuenta', subtitle: 'Una sola cuenta para Android y la web.' },
  recover: { title: 'Recuperar acceso', subtitle: 'Te enviamos un enlace para elegir otra contraseña.' },
  reset: { title: 'Nueva contraseña', subtitle: 'Pega el código que llegó a tu correo y elige una contraseña nueva.' },
};

/** A single-line field in the app's dark identity: hairline box, fixed leading, no drift. */
function Field({
  label,
  value,
  onChangeText,
  secure = false,
  keyboardType = 'default',
  autoComplete,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoComplete?: 'email' | 'password' | 'new-password' | 'name';
  placeholder?: string;
}) {
  const muted = useThemeColor('muted');
  return (
    <View className="gap-1.5">
      <Text className="text-3xs font-semibold uppercase tracking-wider text-muted">{label}</Text>
      <View className="flex-row items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1">
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secure}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
          autoCorrect={false}
          autoComplete={autoComplete}
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={muted}
          className="flex-1 py-3 text-sm leading-none text-foreground"
        />
      </View>
    </View>
  );
}

/**
 * Sign-in, sign-up and account recovery. The person lands on the app's home only when a
 * session exists: navigation happens from the effect on `user`, never from a handler, so a
 * slow server cannot open home signed out.
 */
export default function EntrarScreen() {
  const nav = useNav();
  const { user, signInWithEmail, signUpWithEmail, requestPasswordReset, resetPassword } = useAuth();

  const accent = useThemeColor('accent');
  const white = useThemeColor('accent-foreground');
  const success = useThemeColor('success');
  const danger = useThemeColor('danger');
  const muted = useThemeColor('muted');

  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (user) nav.replace('/');
  }, [user]);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage(null);
    setPassword('');
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        Presets.System.notificationSuccess();
      }
      if (mode === 'signup') {
        if (password.length < 8) throw new Error('La contraseña necesita al menos 8 caracteres.');
        await signUpWithEmail(email, password, name);
        Presets.System.notificationSuccess();
      }
      if (mode === 'recover') {
        await requestPasswordReset(email);
        Presets.System.notificationSuccess();
        setMessage({ ok: true, text: 'Si ese correo tiene cuenta, el enlace va en camino. Revisa también el spam.' });
        setMode('reset');
      }
      if (mode === 'reset') {
        await resetPassword(token.trim(), password);
        setMessage({ ok: true, text: 'Contraseña cambiada. Ya puedes entrar con ella.' });
        setMode('signin');
      }
    } catch (error) {
      Presets.System.notificationWarning();
      setMessage({
        ok: false,
        text: error instanceof Error ? error.message : 'No pudimos completar la operación. Revisa tu conexión.',
      });
    } finally {
      setBusy(false);
    }
  }

  const headings = TITLES[mode];
  const primaryLabel =
    mode === 'signin'
      ? 'Entrar'
      : mode === 'signup'
        ? 'Crear mi cuenta'
        : mode === 'recover'
          ? 'Enviar enlace'
          : 'Cambiar contraseña';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="px-5 pt-safe-offset-6 pb-safe-offset-6 gap-5"
        keyboardShouldPersistTaps="handled">
        <View className="gap-2">
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: accent }}>
            <Ionicons name="analytics" size={24} color={white} />
          </View>
          <Text className="text-3xl font-bold text-foreground">{headings.title}</Text>
          <Text className="text-sm leading-5 text-muted">{headings.subtitle}</Text>
        </View>

        <Card>
          <View className="gap-3">
            {mode === 'signup' ? (
              <Field
                label="Nombre"
                value={name}
                onChangeText={setName}
                autoComplete="name"
                placeholder="Como quieres aparecer"
              />
            ) : null}
            {mode !== 'reset' ? (
              <Field
                label="Correo"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoComplete="email"
                placeholder="tucorreo@dominio.com"
              />
            ) : null}
            {mode === 'reset' ? (
              <Field label="Código del correo" value={token} onChangeText={setToken} placeholder="Pega el código" />
            ) : null}
            {mode !== 'recover' ? (
              <Field
                label={mode === 'reset' ? 'Contraseña nueva' : 'Contraseña'}
                value={password}
                onChangeText={setPassword}
                secure
                autoComplete={mode === 'signin' ? 'password' : 'new-password'}
                placeholder={mode === 'signin' ? 'Tu contraseña' : 'Mínimo 8 caracteres'}
              />
            ) : null}
          </View>
        </Card>

        {message ? (
          <View
            className={
              message.ok
                ? 'flex-row items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3'
                : 'flex-row items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3'
            }>
            <Ionicons name={message.ok ? 'checkmark-circle' : 'alert-circle'} size={14} color={message.ok ? success : danger} />
            <Text className={message.ok ? 'flex-1 text-3xs leading-4 text-success' : 'flex-1 text-3xs leading-4 text-danger'}>
              {message.text}
            </Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={primaryLabel}
          onPress={submit}
          style={{ backgroundColor: accent }}
          className="items-center rounded-full py-3.5">
          <Text className="text-sm font-bold" style={{ color: white }}>
            {busy ? 'Un momento…' : primaryLabel}
          </Text>
        </Pressable>

        <View className="gap-2">
          {mode === 'signin' ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Recuperar contraseña"
                onPress={() => switchMode('recover')}
                className="items-center py-1">
                <Text className="text-xs font-semibold" style={{ color: accent }}>
                  Olvidé mi contraseña
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Crear una cuenta"
                onPress={() => switchMode('signup')}
                className="items-center rounded-full border border-border py-3">
                <Text className="text-xs font-semibold text-foreground">Crear una cuenta nueva</Text>
              </Pressable>
            </>
          ) : null}
          {mode !== 'signin' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver a entrar"
              onPress={() => switchMode('signin')}
              className="items-center py-1">
              <Text className="text-xs font-semibold text-muted">Volver a entrar</Text>
            </Pressable>
          ) : null}
        </View>

        <Text className="text-center text-3xs leading-4" style={{ color: muted }}>
          Solo mayores de 18 años. Tus saldos y movimientos viven en tu cuenta, no en este teléfono. Juega con
          responsabilidad.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
