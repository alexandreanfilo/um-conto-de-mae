import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import stitchLogoDay from '../../assets/stitch-logo-day.png';
import stitchLogoNight from '../../assets/stitch-logo-night.png';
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
          accessibilityLabel={ptBR.backToCatalog}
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
          <Image
            accessible={false}
            resizeMode="contain"
            source={appearance === 'night' ? stitchLogoNight : stitchLogoDay}
            style={styles.logo}
          />
          <Text
            style={[
              styles.title,
              { color: tokens.text, fontFamily: tokens.headingFont },
              width < 600 && styles.smallTitle,
            ]}
          >
            {ptBR.applicationTitle}
          </Text>
        </Pressable>
        <View style={styles.actions}>
          <ActionButton
            compact
            variant="soft"
            label={appearance === 'night' ? '☀' : '☾'}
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
            label={width < 600 ? ptBR.adultAccountShort : ptBR.adultAccount}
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
  logo: { width: 30, height: 36 },
  title: { fontSize: 20, maxWidth: 180, flexShrink: 1 },
  smallTitle: { fontSize: 16, maxWidth: 100 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
