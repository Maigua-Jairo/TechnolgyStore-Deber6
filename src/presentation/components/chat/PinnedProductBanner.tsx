import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

export function PinnedProductBanner({ producto }: { producto: Product }) {
  return (
    <View
      className="mx-4 flex-row items-center gap-3 rounded-2xl border-2 bg-superficie p-3"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View
        className="shrink-0 items-center justify-center overflow-hidden rounded-xl"
        style={{ width: '18%', aspectRatio: 1, backgroundColor: '#151D33' }}
      >
        {producto.imagenUrl ? (
          <Image
            source={{ uri: producto.imagenUrl }}
            style={{ width: '84%', aspectRatio: 1 }}
            contentFit="contain"
            transition={200}
          />
        ) : (
          <Text className="text-xl font-extrabold text-acento">
            {producto.nombre.charAt(0)}
          </Text>
        )}
      </View>

      <Text className="min-w-0 flex-1 text-base font-bold text-texto">
        {producto.nombre}
      </Text>

      <Text className="shrink text-base font-extrabold text-acento">
        ${producto.precio.toFixed(2)}
      </Text>
    </View>
  );
}