import { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  mensaje: string;
  onComplete: () => void;
}

export function AuthTransition({ mensaje, onComplete }: Props) {
  const insets = useSafeAreaInsets();
  const [error, setError] = useState<string | null>(null);
  const completada = useRef(false);

  function completar() {
    if (completada.current) return;
    completada.current = true;
    onComplete();
  }

  return (
    <View
      className="flex-1 items-center justify-center"
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingHorizontal: 24,
        backgroundColor: '#090A0F',
      }}
    >
      {error ? (
        <View className="items-center gap-4">
          <Text className="text-center font-bold text-rosa">
            No se pudo cargar la animación.
          </Text>
          <Text className="text-center text-muted">{error}</Text>
          <Pressable
            onPress={completar}
            className="rounded-xl border-2 px-5 py-3"
            style={{ borderColor: '#00F5D4' }}
            accessibilityRole="button"
          >
            <Text className="font-bold text-acento">Continuar</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <LottieView
            source={require('../../../../assets/Animaciones/Controller.json')}
            autoPlay
            loop={false}
            onAnimationFinish={(cancelada) => {
              if (!cancelada) completar();
            }}
            onAnimationFailure={setError}
            style={{ width: '80%', maxWidth: 320, aspectRatio: 1 }}
            resizeMode="contain"
          />
          <Text className="mt-4 text-center text-base font-bold text-texto">
            {mensaje}
          </Text>
        </>
      )}
    </View>
  );
}
