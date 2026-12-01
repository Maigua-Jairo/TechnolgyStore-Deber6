import { Pressable, Text, View } from 'react-native';
import { ResumenSala } from '../../../domain/entities/ResumenSala';

const ACENTO = '#00F5D4';
const ROSA = '#FF2A85';

interface Props {
  sala: ResumenSala;
  onPress: () => void;
}

export function SellerChatCard({ sala, onPress }: Props) {
  const iniciales = sala.clienteNombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase();

  const hora = sala.ultimoEn
    ? sala.ultimoEn.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-4 rounded-3xl border bg-superficie p-4 active:opacity-80"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View
        className="h-14 w-14 items-center justify-center rounded-full bg-fondo"
        style={{ borderWidth: 2, borderColor: ROSA }}
      >
        <Text className="text-lg font-extrabold text-texto">{iniciales}</Text>
      </View>

      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center justify-between">
          <Text className="flex-1 text-base font-bold text-texto" numberOfLines={1}>
            {sala.clienteNombre}
          </Text>
          <Text className="ml-2 text-xs text-muted">{hora}</Text>
        </View>

        <View className="self-start rounded-md px-2 py-0.5" style={{ backgroundColor: ACENTO }}>
          <Text className="text-xs font-bold text-fondo" numberOfLines={1}>
            {sala.productoNombre}
          </Text>
        </View>

        <Text className="text-sm text-muted" numberOfLines={1}>
          {sala.ultimoTexto ?? 'Sin mensajes aún'}
        </Text>
      </View>
    </Pressable>
  );
}