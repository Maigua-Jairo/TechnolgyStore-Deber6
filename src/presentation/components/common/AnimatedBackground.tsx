import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface BlobProps {
  color: string;
  size: number;
  x: number;        // posición horizontal relativa (0 a 1)
  y: number;        // posición vertical relativa (0 a 1)
  rango: number;    // distancia que recorre en píxeles
  duracion: number; // milisegundos por trayecto
  retraso?: number;
}

function Blob({ color, size, x, y, rango, duracion, retraso = 0 }: BlobProps) {
  const { width, height } = useWindowDimensions();
  const desplazamientoX = useSharedValue(0);
  const desplazamientoY = useSharedValue(0);

  useEffect(() => {
    const config = { duration: duracion, easing: Easing.inOut(Easing.sin) };

    // withRepeat con reverse=true hace el vaivén: ida y vuelta
    desplazamientoX.value = withDelay(
      retraso,
      withRepeat(withTiming(rango, config), -1, true),
    );
    desplazamientoY.value = withDelay(
      retraso,
      withRepeat(withTiming(rango * 0.7, config), -1, true),
    );
  }, [rango, duracion, retraso, desplazamientoX, desplazamientoY]);

  const estilo = useAnimatedStyle(() => ({
    transform: [
      { translateX: desplazamientoX.value },
      { translateY: desplazamientoY.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.bolita,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: width * x - size / 2,
          top: height * y - size / 2,
          backgroundColor: color,
          boxShadow: `0px 0px ${size}px ${size / 2}px ${color}`,
        },
        estilo,
      ]}
    />
  );
}

export function AnimatedBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Blob color="#00F5D4" size={160} x={0.05} y={0.08} rango={40} duracion={5000} />
      <Blob color="#00F5D4" size={120} x={0.92} y={0.12} rango={30} duracion={6500} retraso={800} />
      <Blob color="#FF2A85" size={200} x={0.02} y={0.62} rango={50} duracion={7000} retraso={300} />
      <Blob color="#FF2A85" size={160} x={0.98} y={0.8} rango={35} duracion={5800} retraso={1200} />
    </View>
  );
}

const styles = StyleSheet.create({
  bolita: {
    position: 'absolute',
    opacity: 0.35,
  },
});