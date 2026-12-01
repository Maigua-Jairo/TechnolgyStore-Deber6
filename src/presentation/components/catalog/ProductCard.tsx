import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

const ACENTO = '#00F5D4';

interface Props {
  producto: Product;
  onConsultar: (producto: Product) => void;
  deshabilitada?: boolean;
}

export function ProductCard({ producto, onConsultar, deshabilitada = false }: Props) {
  return (
    <View
      className="flex-row gap-4 rounded-3xl border bg-fondo p-4"
      style={{ borderColor: '#252B43' }}
    >
      <View className="h-[130px] w-[130px] items-center justify-center rounded-2xl bg-superficie">
        {producto.imagenUrl ? (
          <Image
            source={{ uri: producto.imagenUrl }}
            style={{ width: 110, height: 110 }}
            contentFit="contain"
            transition={200}
          />
        ) : (
          <Text className="text-4xl font-extrabold text-acento">
            {producto.nombre.charAt(0)}
          </Text>
        )}
      </View>

      <View className="flex-1 justify-between py-1">
        <Text className="text-base font-bold text-texto" numberOfLines={2}>
          {producto.nombre}
        </Text>

        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-extrabold text-acento">
            ${producto.precio.toFixed(2)}
          </Text>

          <Pressable
            onPress={() => onConsultar(producto)}
            disabled={deshabilitada}
            className="rounded-full bg-acento px-4 py-2.5 active:opacity-80"
            style={{
              boxShadow: '0px 0px 16px 2px rgba(0, 245, 212, 0.45)',
              opacity: deshabilitada ? 0.5 : 1,
            }}
          >
            <Text className="font-bold text-fondo">Consultar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}