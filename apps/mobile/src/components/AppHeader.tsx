import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { BrandMark } from './BrandMark';
import { ptBR } from '../locales/pt-BR';
import { useAppearance } from '../theme/AppearanceContext';
import { ActionButton } from './StoryControls';

export function AppHeader({
  onCatalog,
  onAdultAccount,
}: {
  onCatalog: () => void;
  onAdultAccount: () => void;
}) {
  const { appearance, setAppearance, tokens } = useAppearance();
  const { width } = useWindowDimensions();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.outer}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ptBR.brandHome}
          onPress={onCatalog}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [
            styles.brand,
            {
              borderColor: focused ? tokens.focus : 'transparent',
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <BrandMark compact={width < 600} />
          <Text
            style={[
              styles.title,
              { color: tokens.text, fontFamily: tokens.headingFont },
              width < 600 && styles.smallTitle,
            ]}
          >
            {ptBR.brandWordmark}
          </Text>
        </Pressable>
        <View style={styles.actions}>
          <ActionButton
            compact
            variant="soft"
            label={appearance === 'night' ? ptBR.themeDay : ptBR.themeNight}
            icon={appearance === 'night' ? 'sun' : 'moon'}
            iconOnly
            style={styles.themeButton}
            labelSize={20}
            accessibilityLabel={
              appearance === 'night' ? ptBR.themeDay : ptBR.themeNight
            }
            onPress={() =>
              setAppearance(appearance === 'night' ? 'day' : 'night')
            }
          />
          <ActionButton
            compact
            variant="lilac"
            label={ptBR.adultAccount}
            icon="user"
            iconOnly={width < 600}
            onPress={onAdultAccount}
            accessibilityLabel={ptBR.adultAccount}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { paddingHorizontal: 24, paddingVertical: 12 },
  header: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    minHeight: 48,
    flexShrink: 1,
    padding: 2,
  },
  themeButton: { width: 52, paddingHorizontal: 0 },
  title: { fontSize: 24, maxWidth: 180, flexShrink: 1, lineHeight: 26 },
  smallTitle: { fontSize: 19, maxWidth: 120, lineHeight: 22 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
