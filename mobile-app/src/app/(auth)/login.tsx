import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { ScreenContainer } from '@/components/screen-container';
import { TextField } from '@/components/text-field';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuthStore } from '@/store/useAuthStore';

type AuthMode = 'signin' | 'signup';

export default function LoginScreen() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const error = useAuthStore((state) => state.error);
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const signInWithEmail = useAuthStore((state) => state.signInWithEmail);
  const signUpWithEmail = useAuthStore((state) => state.signUpWithEmail);
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);

  const handleSubmit = async () => {
    const success =
      mode === 'signin' ? await signInWithEmail(email, password) : await signUpWithEmail(email, password, fullName);

    if (success) {
      router.replace('/(tabs)');
    }
  };

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Ionicons name="airplane" size={28} color={Colors.onPrimary} />
        </View>
        <Text style={styles.title}>AI Gezi Rehberi</Text>
        <Text style={styles.subtitle}>Yapay zeka destekli kişisel tatil planlayıcın</Text>
      </View>

      <View style={styles.form}>
        {mode === 'signup' ? (
          <TextField label="Ad Soyad" value={fullName} onChangeText={setFullName} placeholder="Adın ve soyadın" autoCapitalize="words" />
        ) : null}
        <TextField
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          placeholder="ornek@eposta.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField label="Şifre" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!isSupabaseConfigured ? (
          <Text style={styles.hint}>
            Backend yapılandırılmadı. E-posta ile giriş şu an devre dışı — &quot;Misafir olarak devam et&quot; ile uygulamayı
            keşfedebilirsin.
          </Text>
        ) : null}

        <Button
          label={mode === 'signin' ? 'Giriş Yap' : 'Hesap Oluştur'}
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={!isSupabaseConfigured}
        />

        <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          <Text style={styles.toggleText}>
            {mode === 'signin' ? 'Hesabın yok mu? Kayıt ol' : 'Zaten hesabın var mı? Giriş yap'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerLabel}>veya</Text>
        <View style={styles.dividerLine} />
      </View>

      <Button label="Misafir olarak devam et" onPress={handleGuest} variant="secondary" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  form: {
    gap: Spacing.md,
  },
  error: {
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  hint: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  toggleText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
