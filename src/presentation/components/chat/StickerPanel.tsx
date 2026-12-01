import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { Sticker } from '../../../domain/repositories/StickerRepository';
import { useStickers } from '../../hooks/useStickers';

interface Props {
  onSeleccionar: (sticker: Sticker) => void;
}

export function StickerPanel({ onSeleccionar }: Props) {
  const { stickers, consulta, setConsulta, cargando, error } = useStickers();

  return (
    <View className="h-[300px] border-t bg-superficie px-3 pt-3" style={{ borderColor: '#2A2D3A' }}>
      <TextInput
        className="rounded-full bg-fondo px-4 py-2.5 text-texto"
        placeholder="Buscar stickers..."
        placeholderTextColor="#6B7280"
        value={consulta}
        onChangeText={setConsulta}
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
            <Pressable onPress={() => onSeleccionar(item)} className="m-1 flex-1 items-center">
              <Image
                source={{ uri: item.url }}
                style={{ width: 100, height: 100 }}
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