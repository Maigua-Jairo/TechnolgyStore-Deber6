import { StyleSheet, View } from 'react-native';
import { HexGrid } from './HexGrid';
import { AnimatedBackground } from './AnimatedBackground';

interface Props {
  intensidadHex?: number;
}

export function ScreenBackground({ intensidadHex = 0.1 }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <HexGrid opacidad={intensidadHex} />
      <AnimatedBackground />
    </View>
  );
}