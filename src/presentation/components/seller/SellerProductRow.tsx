import { Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

export function SellerProductRow({ producto }: { producto: Product }) {
  return (
    <View
      className="flex-row items-center gap-4 rounded-3xl border bg-superficie p-4"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View className="h-14 w-14 items-center justify-center rounded-xl bg-fondo">
        <Text className="text-xl font-extrabold text-acento">{producto.nombre.charAt(0)}</Text>
      </View>

      <View className="flex-1">
        <Text className="text-base font-bold text-texto" numberOfLines={1}>
          {producto.nombre}
        </Text>
        <Text className="text-xs text-muted">{producto.categoria}</Text>
      </View>

      <Text className="font-extrabold text-acento">${producto.precio.toFixed(2)}</Text>
    </View>
  );
}