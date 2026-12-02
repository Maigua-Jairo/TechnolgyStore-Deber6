import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import type { Product } from '../../../domain/entities/Product';

interface Props {
  producto: Product;
  onEditar: () => void;
}

export function SellerProductRow({ producto, onEditar }: Props) {
  return (
    <View
      className="flex-row items-center gap-3 rounded-3xl border-2 bg-superficie p-3"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View
        className="h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl"
        style={{ backgroundColor: '#090A0F' }}
      >
        {producto.imagenUrl ? (
          <Image
            source={{ uri: producto.imagenUrl }}
            style={{ width: 48, height: 48 }}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <Text className="text-xl font-extrabold text-acento">{producto.nombre.charAt(0)}</Text>
        )}
      </View>

      <View className="min-w-0 flex-1">
        <Text className="text-base font-bold text-texto" numberOfLines={2}>
          {producto.nombre}
        </Text>
        <Text className="text-xs text-muted">{producto.categoria}</Text>
      </View>

      <Text className="shrink text-base font-extrabold text-acento">
        ${producto.precio.toFixed(2)}
      </Text>

      <Pressable
        onPress={onEditar}
        className="rounded-full border px-3 py-2 active:opacity-70"
        style={{ borderColor: '#00F5D4' }}
        accessibilityRole="button"
        accessibilityLabel={`Editar ${producto.nombre}`}
      >
        <Text className="text-sm font-bold text-acento">Editar</Text>
      </Pressable>
    </View>
  );
}