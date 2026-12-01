import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Sticker } from '../../../domain/repositories/StickerRepository';
import { useStickers } from '../../hooks/useStickers';

interface Props {
  onSeleccionar: (sticker: Sticker) => void;
}

export function StickerPanel({ onSeleccionar }: Props) {
  const { height } = useWindowDimensions();
  const { stickers, consulta, setConsulta, cargando, error } = useStickers();

  return (
    <View
      className="border-t-2 bg-superficie px-3 pt-3"
      style={{ height: Math.max(180, Math.min(300, height * 0.4)), borderColor: '#2A2D3A' }}
    >
      <TextInput
        className="rounded-full px-4 py-2.5 text-texto"
        placeholder="Buscar stickers..."
        placeholderTextColor="#6B7280"
        value={consulta}
        onChangeText={setConsulta}
        style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: '#2A2D3A' }}
      />

      {cargando ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#00F5D4" />
        </View>
      ) : error ? (
        <Text className="mt-4 text-center text-rosa">{error}</Text>
      ) : (
        <FlatList
          data={stickers}
          keyExtractor={(s) => s.id}
          numColumns={3}
          className="mt-3 flex-1"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onSeleccionar(item)}
              className="m-1 flex-1 items-center"
              style={{ aspectRatio: 1 }}
            >
              <Image
                source={{ uri: item.url }}
                style={{ width: '84%', aspectRatio: 1 }}
                contentFit="contain"
                transition={150}
              />
            </Pressable>
          )}
          ListEmptyComponent={
            <Text className="mt-6 text-center text-muted">Sin resultados</Text>
          }
          ListFooterComponent={
            <Text className="my-2 text-center text-[11px] text-muted">Powered by GIPHY</Text>
          }
        />
      )}
    </View>
  );
}