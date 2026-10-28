import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { useAppearance } from '../theme/AppearanceContext';
import { StoryIcon } from './StoryIcon';
import type { StoryIconName } from './StoryIcon';
import { useMotionEnvironment } from './useMotionEnvironment';

interface ActionButtonProps {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'soft' | 'lilac';
  expanded?: boolean;
  compact?: boolean;
  icon?: StoryIconName;
  iconOnly?: boolean;
  stacked?: boolean;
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
  iconOnly = icon === 'search',
  stacked = false,
  labelSize,
  style,
}: ActionButtonProps) {
  const { tokens } = useAppearance();
  const { reduced, foreground, finePointer } = useMotionEnvironment();
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const lift = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;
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
  const canMove = !reduced && foreground && !disabled;
  const layout = StyleSheet.flatten(style);

  useEffect(() => {
    if (!canMove) {
      lift.setValue(0);
      bounce.setValue(0);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(lift, {
        toValue: hovered && finePointer ? 1 : 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(bounce, {
        toValue: pressed ? 1 : 0,
        duration: 120,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [bounce, canMove, finePointer, hovered, lift, pressed]);

  return (
    <Animated.View
      style={{
        flex: layout?.flex,
        alignSelf: layout?.alignSelf,
        width: layout?.width,
        minWidth: layout?.minWidth,
        maxWidth: layout?.maxWidth,
        transform: [
          {
            translateY: lift.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -2],
            }),
          },
          {
            scale: bounce.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0.97],
            }),
          },
        ],
      }}
    >
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled, selected, expanded }}
        aria-pressed={selected}
        aria-expanded={expanded}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onPress={onPress}
        style={[
          styles.button,
          compact && styles.compact,
          {
            backgroundColor: background,
            borderColor: focused ? tokens.focus : background,
          },
          disabled && styles.disabled,
          style,
        ]}
      >
        <View style={[styles.content, stacked && styles.stacked]}>
          {icon && (
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: lift.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', icon === 'sun' ? '35deg' : '-9deg'],
                    }),
                  },
                  {
                    scale: lift.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.1],
                    }),
                  },
                ],
              }}
            >
              <StoryIcon
                name={icon}
                large={(iconOnly && !compact) || stacked}
              />
            </Animated.View>
          )}
          {!iconOnly && (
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
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    minWidth: 44,
    borderRadius: 30,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 48, paddingHorizontal: 10, paddingVertical: 5 },
  content: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  stacked: { flexDirection: 'column', gap: 7, paddingVertical: 4 },
  label: { fontSize: 16, textAlign: 'center', flexShrink: 1 },
  compactLabel: { fontSize: 13 },
  disabled: { opacity: 0.55 },
});
