import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';

interface Props {
  mensaje: string;
  color: string;
  onLoaded: () => void;
  onFailure: (error: string) => void;
}

export function GamingLoader({ mensaje, color, onLoaded, onFailure }: Props) {
  const [error, setError] = useState<string | null>(null);

  function reportarError(mensajeError: string) {
    setError(mensajeError);
    onFailure(mensajeError);
  }

  return (
    <View className="flex-1 items-center justify-center gap-3">
      {error ? (
        <>
          <ActivityIndicator color={color} />
          <Text className="text-center text-rosa">
            No se pudo cargar la animación.
          </Text>
          <Text className="text-center text-muted">{error}</Text>
        </>
      ) : (
        <LottieView
          source={require('../../../../assets/Animaciones/gaming.json')}
          autoPlay
          loop
          onAnimationLoaded={onLoaded}
          onAnimationFailure={reportarError}
          style={{ width: '55%', maxWidth: 220, aspectRatio: 1 }}
          resizeMode="contain"
        />
      )}
      {!error && <Text className="text-center text-muted">{mensaje}</Text>}
    </View>
  );
}
