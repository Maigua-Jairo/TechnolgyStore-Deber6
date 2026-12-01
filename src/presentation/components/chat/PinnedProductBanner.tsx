import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

export function PinnedProductBanner({ producto }: { producto: Product }) {
  return (
    <View
      className="mx-4 flex-row items-center gap-4 rounded-2xl border bg-superficie p-3"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View className="h-16 w-16 items-center justify-center rounded-xl bg-fondo">
        {producto.imagenUrl ? (
          <Image
            source={{ uri: producto.imagenUrl }}
            style={{ width: 52, height: 52 }}
            contentFit="contain"
            transition={200}
          />
        ) : (
          <Text className="text-xl font-extrabold text-acento">
            {producto.nombre.charAt(0)}
          </Text>
        )}
      </View>

      <Text className="flex-1 text-base font-bold text-texto" numberOfLines={1}>
        {producto.nombre}
      </Text>

      <Text className="text-lg font-extrabold text-acento">
        ${producto.precio.toFixed(2)}
      </Text>
    </View>
  );
}