import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ptBR } from '../../locales/pt-BR';
import { ApiClientError, catalogApi } from '../../services/api/client';
import { saveAccessToken } from './credential-store';

interface LoginScreenProps {
  onBack: () => void;
  onSignedIn: () => void;
}

export function LoginScreen({ onBack, onSignedIn }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const response = await catalogApi.login({ email, password });
      await saveAccessToken(response.accessToken);
      onSignedIn();
    } catch (cause) {
      setError(
        cause instanceof ApiClientError &&
          (cause.code === 'INVALID_CREDENTIALS' ||
            cause.code === 'VALIDATION_ERROR')
          ? ptBR.loginInvalid
          : ptBR.loginUnavailable,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.content}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ptBR.backToCatalog}
        onPress={onBack}
        style={styles.secondaryButton}
      >
        <Text style={styles.link}>{ptBR.backToCatalog}</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.heading}>
        {ptBR.loginHeading}
      </Text>
      <Text style={styles.label}>{ptBR.emailLabel}</Text>
      <TextInput
        accessibilityLabel={ptBR.emailLabel}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        onChangeText={setEmail}
        value={email}
        style={styles.input}
      />
      <Text style={styles.label}>{ptBR.passwordLabel}</Text>
      <TextInput
        accessibilityLabel={ptBR.passwordLabel}
        autoComplete="current-password"
        onChangeText={setPassword}
        onSubmitEditing={() => void signIn()}
        secureTextEntry
        value={password}
        style={styles.input}
      />
      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      {loading && <Text>{ptBR.loginLoading}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: loading }}
        disabled={loading}
        onPress={() => void signIn()}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryText}>{ptBR.signIn}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={styles.secondaryButton}
      >
        <Text style={styles.link}>{ptBR.browsePublicCatalog}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, maxWidth: 440, padding: 24, width: '100%' },
  error: { color: '#9A312C', fontSize: 16 },
  heading: { color: '#243E63', fontSize: 28, fontWeight: '700', marginTop: 12 },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#66758A',
    borderRadius: 12,
    borderWidth: 1,
    color: '#243E63',
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  label: { color: '#243E63', fontSize: 16, fontWeight: '600' },
  link: { color: '#243E63', fontSize: 16, fontWeight: '600' },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#243E63',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 48,
  },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryButton: { justifyContent: 'center', minHeight: 44 },
});
