import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Eye,
  EyeOff,
  Heart,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Sun,
  UserRound,
} from 'lucide-react-native';
import { View, StyleSheet } from 'react-native';
import { useAppearance } from '../theme/AppearanceContext';

const icons = {
  search: Search,
  sun: Sun,
  moon: Moon,
  user: UserRound,
  heart: Heart,
  book: BookOpen,
  sparkles: Sparkles,
  moment: CloudSun,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  play: Play,
  pause: Pause,
  'rotate-ccw': RotateCcw,
  'rotate-cw': RotateCw,
  eye: Eye,
  'eye-off': EyeOff,
};
export type StoryIconName = keyof typeof icons;

export function StoryIcon({
  name,
  large = false,
  plain = false,
}: {
  name: StoryIconName;
  large?: boolean;
  plain?: boolean;
}) {
  const { appearance, tokens } = useAppearance();
  const Icon = icons[name];
  const warm = ['heart', 'play', 'pause'].includes(name);
  const sunny = ['sun', 'moon', 'moment', 'sparkles'].includes(name);
  const color = warm
    ? appearance === 'night'
      ? '#F5BDA2'
      : '#AF5845'
    : sunny
      ? appearance === 'night'
        ? '#F0D49E'
        : '#936523'
      : tokens.lilacText;
  const background = warm
    ? appearance === 'night'
      ? '#513F4C'
      : '#FBE1D1'
    : sunny
      ? appearance === 'night'
        ? '#49435A'
        : '#FBEDBD'
      : tokens.lilac;
  const filled = ['heart', 'play', 'sun', 'moon'].includes(name);
  return (
    <View
      accessible={false}
      style={[
        styles.badge,
        large && styles.large,
        plain && styles.plain,
        { backgroundColor: plain ? 'transparent' : background },
      ]}
    >
      <Icon
        width={large ? 29 : 22}
        height={large ? 29 : 22}
        color={plain ? tokens.text : color}
        strokeWidth={2.4}
        fill={filled ? color : 'none'}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  badge: {
    pointerEvents: 'none',
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { width: 50, height: 50, borderRadius: 20 },
  plain: { width: 24, height: 24 },
});
