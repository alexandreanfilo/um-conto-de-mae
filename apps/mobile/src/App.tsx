import { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';

import { LoginScreen } from './features/auth/LoginScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';

export function App() {
  const [screen, setScreen] = useState<'catalog' | 'login'>('catalog');
  const [signedIn, setSignedIn] = useState(false);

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
        <CatalogScreen
          onAdultAccount={() => setScreen('login')}
          signedIn={signedIn}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#FAF7F2', flex: 1 },
});
