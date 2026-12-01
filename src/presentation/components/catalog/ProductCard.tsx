import { Pressable, Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

interface Props {
  producto: Product;
  onPress: (producto: Product) => void;
  deshabilitada?: boolean;
}

export function ProductCard({ producto, onPress, deshabilitada = false }: Props) {
  return (
    <Pressable
      className="m-1.5 flex-1 rounded-2xl border border-acento bg-superficie p-3 active:opacity-80 disabled:opacity-50"
      onPress={() => onPress(producto)}
      disabled={deshabilitada}
    >
      <View className="mb-2.5 h-90px items-center justify-center rounded-xl bg-fondo">
        <Text className="text-[32px] font-extrabold text-acento">{producto.nombre.charAt(0)}</Text>
      </View>
      <Text className="text-sm font-bold text-texto" numberOfLines={2}>{producto.nombre}</Text>
      <Text className="mt-0.5 text-xs text-muted">{producto.categoria}</Text>
      <Text className="mt-1.5 font-bold text-acento">${producto.precio.toFixed(2)}</Text>
    </Pressable>
  );
}