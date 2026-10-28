import Slider from '@react-native-community/slider';
import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import { playbackClock } from './playback-presentation';
import type { SeekControlProps } from './playback-presentation';

export function SeekControl({
  position,
  duration,
  disabled,
  onSeek,
}: SeekControlProps) {
  const { tokens } = useAppearance();
  const maximum = Math.max(1, duration);
  const value = Math.min(maximum, Math.max(0, position));
  return (
    <Slider
      accessibilityLabel={ptBR.seekAudio}
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: 0,
        max: maximum,
        now: value,
        text: ptBR.sliderValue(playbackClock(value), playbackClock(duration)),
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (disabled) return;
        if (event.nativeEvent.actionName === 'increment')
          onSeek(Math.min(maximum, value + 5));
        if (event.nativeEvent.actionName === 'decrement')
          onSeek(Math.max(0, value - 5));
      }}
      disabled={disabled}
      minimumValue={0}
      maximumValue={maximum}
      value={value}
      step={1}
      onSlidingComplete={onSeek}
      minimumTrackTintColor={tokens.accent}
      maximumTrackTintColor={tokens.border}
      thumbTintColor={tokens.accent}
      style={{ height: 44, width: '100%' }}
    />
  );
}
