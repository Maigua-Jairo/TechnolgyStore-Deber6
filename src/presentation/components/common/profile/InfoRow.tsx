import { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface Props {
  icono: ReactNode;
  etiqueta: string;
  valor: string;
  colorValor?: string;
}

export function InfoRow({ icono, etiqueta, valor, colorValor = '#FFFFFF' }: Props) {
  return (
    <View
      className="flex-row items-center gap-3 rounded-2xl border-2 bg-superficie p-3"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View className="h-12 w-12 items-center justify-center rounded-xl bg-superficie">
        {icono}
      </View>

      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-base font-bold text-texto">{etiqueta}</Text>
        <Text className="text-base" style={{ color: colorValor, flexShrink: 1 }}>
          {valor}
        </Text>
      </View>
    </View>
  );
}