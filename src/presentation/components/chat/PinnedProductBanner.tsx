import { Text, View } from 'react-native';

interface Props {
  nombre: string;
  precio: number;
}

export function PinnedProductBanner({ nombre, precio }: Props) {
  return (
    <View className="border-b border-acento bg-superficie p-3.5">
      <Text className="text-xs text-muted">Consultando sobre</Text>
      <Text className="text-base font-bold text-texto" numberOfLines={1}>{nombre}</Text>
      <Text className="text-sm text-acento">${precio.toFixed(2)}</Text>
    </View>
  );
}