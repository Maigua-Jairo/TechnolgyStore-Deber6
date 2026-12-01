import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

interface Props {
  producto: Product;
  onConsultar: (producto: Product) => void;
  deshabilitada?: boolean;
}

export function ProductCard({ producto, onConsultar, deshabilitada = false }: Props) {
  return (
    <View
      className="w-full flex-row gap-3 rounded-3xl border-2 bg-superficie p-3"
      style={{ borderColor: '#252B43', backgroundColor: '#151D33' }}
    >
      <View
        className="shrink-0 items-center justify-center overflow-hidden rounded-2xl"
        style={{ width: '31%', aspectRatio: 1, backgroundColor: '#090A0F' }}
      >
        {producto.imagenUrl ? (
          <Image
            source={{ uri: producto.imagenUrl }}
            style={{ width: '84%', aspectRatio: 1 }}
            contentFit="contain"
            transition={200}
          />
        ) : (
          <Text className="text-4xl font-extrabold text-acento">
            {producto.nombre.charAt(0)}
          </Text>
        )}
      </View>

      <View className="min-w-0 flex-1 justify-between py-1">
        <Text className="text-base font-bold text-texto" numberOfLines={2}>
          {producto.nombre}
        </Text>

        <View className="mt-2 flex-row flex-wrap items-center justify-between gap-x-2 gap-y-2">
          <Text className="text-lg font-extrabold text-acento">
            ${producto.precio.toFixed(2)}
          </Text>

          <Pressable
            onPress={() => onConsultar(producto)}
            disabled={deshabilitada}
            className="rounded-full bg-acento px-3 py-2 active:opacity-80"
            style={{
              boxShadow: '0px 0px 16px 2px rgba(0, 245, 212, 0.45)',
              opacity: deshabilitada ? 0.5 : 1,
            }}
          >
            <Text className="text-sm font-bold text-fondo">Consultar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}