import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import type { StoryDetailResponse } from '@story/contracts';

import { LoginScreen } from './features/auth/LoginScreen';
import { StoryDetailScreen } from './features/catalog/detail/StoryDetailScreen';
import { CatalogScreen } from './features/catalog/list/CatalogScreen';
import { ptBR } from './locales/pt-BR';

export function App() {
  const [screen, setScreen] = useState<
    'catalog' | 'login' | 'detail' | 'player'
  >('catalog');
  const [signedIn, setSignedIn] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [selectedStory, setSelectedStory] =
    useState<StoryDetailResponse | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={screen === 'catalog' ? styles.visible : styles.hidden}>
        <CatalogScreen
          onAdultAccount={() => setScreen('login')}
          onOpenStory={(id) => {
            setSelectedStoryId(id);
            setScreen('detail');
          }}
          signedIn={signedIn}
        />
      </View>
      {screen === 'login' && (
        <LoginScreen
          onBack={() => setScreen('catalog')}
          onSignedIn={() => {
            setSignedIn(true);
            setScreen('catalog');
          }}
        />
      )}
      {screen === 'detail' && selectedStoryId && (
        <StoryDetailScreen
          id={selectedStoryId}
          onBack={() => setScreen('catalog')}
          onListen={(story) => {
            setSelectedStory(story);
            setScreen('player');
          }}
        />
      )}
      {screen === 'player' && selectedStory && (
        <View style={styles.playerEntry}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setScreen('detail')}
            style={styles.playerBack}
          >
            <Text style={styles.playerText}>{ptBR.backToStory}</Text>
          </Pressable>
          <Text accessibilityRole="header" style={styles.playerTitle}>
            {selectedStory.title}
          </Text>
          <Text style={styles.playerText}>{ptBR.storySelected}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  playerBack: { justifyContent: 'center', minHeight: 44 },
  playerEntry: { backgroundColor: '#0A0F1D', flex: 1, gap: 24, padding: 24 },
  playerText: { color: '#E2E8F0', fontSize: 16 },
  playerTitle: { color: '#E2E8F0', fontSize: 30, fontWeight: '700' },
  safeArea: { backgroundColor: '#FAF7F2', flex: 1 },
  visible: { flex: 1 },
});
