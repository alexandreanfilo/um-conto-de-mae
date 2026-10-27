import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { useAppearance } from '../theme/AppearanceContext';

interface ActionButtonProps {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'soft' | 'lilac';
  expanded?: boolean;
  compact?: boolean;
  icon?: 'search';
  labelSize?: number;
  style?: StyleProp<ViewStyle>;
}

export function ActionButton({
  label,
  accessibilityLabel = label,
  onPress,
  selected,
  disabled = false,
  variant = 'primary',
  expanded,
  compact = false,
  icon,
  labelSize,
  style,
}: ActionButtonProps) {
  const { tokens } = useAppearance();
  const [focused, setFocused] = useState(false);
  const primary = variant === 'primary' || selected;
  const background = primary
    ? tokens.accent
    : variant === 'lilac'
      ? tokens.lilac
      : tokens.chip;
  const color = primary
    ? tokens.accentText
    : variant === 'lilac'
      ? tokens.lilacText
      : tokens.text;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected, expanded }}
      aria-pressed={selected}
      aria-expanded={expanded}
      disabled={disabled}
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        {
          backgroundColor: background,
          borderColor: focused ? tokens.focus : background,
        },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon === 'search' ? (
        <View accessible={false} style={styles.searchIcon}>
          <View style={[styles.searchLens, { borderColor: color }]} />
          <View style={[styles.searchHandle, { backgroundColor: color }]} />
        </View>
      ) : (
        <Text
          style={[
            styles.label,
            compact && styles.compactLabel,
            { color, fontFamily: tokens.labelFont },
            labelSize !== undefined && { fontSize: labelSize },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    minWidth: 44,
    borderRadius: 30,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  label: { fontSize: 16, textAlign: 'center' },
  compactLabel: { fontSize: 13 },
  searchIcon: { width: 20, height: 20 },
  searchLens: { width: 14, height: 14, borderWidth: 2, borderRadius: 8 },
  searchHandle: {
    width: 8,
    height: 2,
    position: 'absolute',
    right: 0,
    bottom: 3,
    transform: [{ rotate: '45deg' }],
  },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
});
