import { Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';

export function SellerProductRow({ producto }: { producto: Product }) {
  return (
    <View
      className="flex-row items-center gap-3 rounded-3xl border-2 bg-superficie p-3"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View className="h-12 w-12 shrink-0 items-center justify-center rounded-xl">
        <Text className="text-xl font-extrabold text-acento">{producto.nombre.charAt(0)}</Text>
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
    </View>
  );
}