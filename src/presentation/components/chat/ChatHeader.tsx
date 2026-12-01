import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { IconoFlechaAtras } from '../common/Iconos';

const ACENTO = '#00F5D4';

interface Props {
  titulo: string;
  subtitulo: string;
}

export function ChatHeader({ titulo, subtitulo }: Props) {
  return (
    <View className="flex-row items-center px-4 pb-3">
      <Pressable
        onPress={() => router.back()}
        className="h-12 w-12 items-center justify-center"
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <IconoFlechaAtras />
      </Pressable>

      <View className="min-w-0 flex-1 items-center">
        <Text className="text-center text-xl font-extrabold text-texto">{titulo}</Text>
        <View className="mt-1 flex-row items-center gap-2">
          <View
            className="h-2.5 w-2.5 rounded-full bg-acento"
            style={{ boxShadow: `0px 0px 8px 2px ${ACENTO}` }}
          />
          <Text className="text-sm text-muted">{subtitulo}</Text>
        </View>
      </View>

      {/* Espacio del mismo ancho que el botón para centrar el título */}
      <View className="h-12 w-12" />
    </View>
  );
}