import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { ptBR } from './locales/pt-BR';

export function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {ptBR.applicationTitle}
        </Text>
      </View>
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
});
