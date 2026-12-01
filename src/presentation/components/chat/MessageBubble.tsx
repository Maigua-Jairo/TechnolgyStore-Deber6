import { Image } from 'expo-image';
import { Text, useWindowDimensions, View } from 'react-native';
import { Message } from '../../../domain/entities/Message';

interface Props {
  mensaje: Message;
  propio: boolean;
  hora: string;
}

export function MessageBubble({ mensaje, propio, hora }: Props) {
  const { width } = useWindowDimensions();
  const alineacion = propio ? 'justify-end' : 'justify-start';

  // Stickers: sin burbuja, el GIF flota sobre el fondo
  if (mensaje.tipo === 'sticker') {
    return (
      <View className={`my-1 flex-row px-4 ${alineacion}`}>
        <View>
          <Image
            source={{ uri: mensaje.mediaUrl }}
            style={{ width: Math.min(140, width * 0.4), aspectRatio: 1 }}
            contentFit="contain"
          />
          <Text className="self-end text-[11px] text-muted">{hora}</Text>
        </View>
      </View>
    );
  }

  // Imágenes: con burbuja y bordes redondeados
  if (mensaje.tipo === 'imagen') {
    return (
      <View className={`my-1 flex-row px-4 ${alineacion}`}>
        <View
          className="max-w-[78%] overflow-hidden rounded-2xl border-2 bg-superficie"
          style={{ width: Math.min(280, width * 0.72), borderColor: '#2A2D3A' }}
        >
          <Image
            source={{ uri: mensaje.mediaUrl }}
            style={{ width: '100%', aspectRatio: 1 }}
            contentFit="cover"
            transition={200}
          />
          <Text className="px-3 py-1.5 text-right text-[11px] text-muted">{hora}</Text>
        </View>
      </View>
    );
  }

  // Texto: burbuja como antes
  return (
    <View className={`my-1 flex-row px-4 ${alineacion}`}>
      <View
        className={`min-w-0 max-w-[78%] rounded-2xl px-4 py-3 ${propio ? 'bg-acento' : 'border-2 bg-superficie'}`}
        style={propio ? undefined : { borderColor: '#2A2D3A' }}
      >
        <Text className={`text-[15px] ${propio ? 'text-fondo' : 'text-texto'}`}>{mensaje.texto}</Text>
        <Text className={`mt-1 self-end text-[11px] ${propio ? 'text-fondo' : 'text-muted'}`}>{hora}</Text>
      </View>
    </View>
  );
}