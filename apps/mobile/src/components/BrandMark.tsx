import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { storyFamilySvg } from '../../assets/brand/story-family';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const size = compact ? 60 : 72;
  return (
    <View
      accessible={false}
      style={[styles.badge, { width: size, height: size }]}
    >
      <SvgXml
        aria-hidden={true}
        xml={storyFamilySvg}
        width={size - 6}
        height={size - 6}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#FFF8EB',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
