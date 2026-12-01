import { Pressable, Text, View } from 'react-native';

const ACENTO = '#00F5D4';

interface Opcion<T extends string> {
  valor: T;
  etiqueta: string;
}

interface Props<T extends string> {
  opciones: Opcion<T>[];
  valor: T;
  onChange: (valor: T) => void;
}

export function SegmentedTabs<T extends string>({ opciones, valor, onChange }: Props<T>) {
  return (
    <View className="flex-row rounded-full bg-superficie p-1.5">
      {opciones.map((opcion) => {
        const activa = opcion.valor === valor;

        return (
          <Pressable
            key={opcion.valor}
            onPress={() => onChange(opcion.valor)}
            className="flex-1 items-center rounded-full py-3"
            style={{
              borderWidth: 2,
              borderColor: activa ? ACENTO : 'transparent',
              backgroundColor: activa ? '#090A0F' : 'transparent',
              boxShadow: activa ? `0px 0px 14px 1px ${ACENTO}` : 'none',
            }}
          >
            <Text className={`text-base ${activa ? 'font-bold text-texto' : 'text-muted'}`}>
              {opcion.etiqueta}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}