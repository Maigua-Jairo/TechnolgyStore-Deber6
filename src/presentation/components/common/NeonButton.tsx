import { ActivityIndicator, Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const ACENTO = '#00F5D4';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  titulo: string;
  onPress: () => void;
  cargando?: boolean;
}

export function NeonButton({ titulo, onPress, cargando = false }: Props) {
  const escala = useSharedValue(1);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => {
        escala.value = withSpring(0.97);
      }}
      onPressOut={() => {
        escala.value = withSpring(1);
      }}
      onPress={onPress}
      disabled={cargando}
      style={[
        estilo,
        {
          alignItems: 'center',
          padding: 16,
          borderRadius: 12,
          backgroundColor: ACENTO,
          boxShadow: '0px 0px 24px 4px rgba(0, 245, 212, 0.45)',
          opacity: cargando ? 0.6 : 1,
        },
      ]}
    >
      {cargando ? (
        <ActivityIndicator color="#090A0F" />
      ) : (
        <Text style={{ color: '#090A0F', fontSize: 16, fontWeight: '800' }}>{titulo}</Text>
      )}
    </AnimatedPressable>
  );
}