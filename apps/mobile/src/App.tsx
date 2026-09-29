import { useCallback, useEffect, useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import type { PublicCategoriesResponse } from '@story/contracts';

import { LoginScreen } from './features/auth/LoginScreen';
import { ptBR } from './locales/pt-BR';
import { catalogApi } from './services/api/client';

export function App() {
  const [screen, setScreen] = useState<'catalog' | 'login'>('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [categories, setCategories] = useState<PublicCategoriesResponse | null>(
    null,
  );
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );

  const loadCategories = useCallback(async () => {
    setStatus('loading');
    try {
      setCategories(await catalogApi.categories());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {screen === 'login' ? (
        <LoginScreen
          onBack={() => setScreen('catalog')}
          onSignedIn={() => {
            setSignedIn(true);
            setScreen('catalog');
          }}
        />
      ) : (
        <View style={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            {ptBR.applicationTitle}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setScreen('login')}
            style={styles.button}
          >
            <Text>{ptBR.adultAccount}</Text>
          </Pressable>
          {signedIn && <Text>{ptBR.signedIn}</Text>}
          {status === 'loading' && (
            <Text accessibilityRole="text">{ptBR.catalogLoading}</Text>
          )}
          {status === 'error' && (
            <>
              <Text accessibilityRole="alert">{ptBR.catalogError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void loadCategories()}
                style={styles.button}
              >
                <Text>{ptBR.retry}</Text>
              </Pressable>
            </>
          )}
          {status === 'ready' && categories && <Text>{ptBR.catalogReady}</Text>}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  safeArea: {
    backgroundColor: '#fffaf5',
    flex: 1,
  },
  title: {
    color: '#35261d',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
    padding: 12,
  },
});
