import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Role } from '../../../domain/entities/User';

const OPCIONES: { valor: Role; etiqueta: string }[] = [
  { valor: 'client', etiqueta: 'Cliente' },
  { valor: 'seller', etiqueta: 'Vendedor' },
];

interface Props {
  valor: Role;
  onChange: (rol: Role) => void;
}

export function RoleCombobox({ valor, onChange }: Props) {
  const [abierto, setAbierto] = useState(false);
  const seleccionada = OPCIONES.find((o) => o.valor === valor)!;

  return (
    <View
      className="w-full"
      style={{ zIndex: abierto ? 20 : 1, elevation: abierto ? 10 : 0 }}
    >
      <Pressable
        className="flex-row items-center justify-between rounded-xl border border-acento bg-superficie p-3.5"
        onPress={() => setAbierto((actual) => !actual)}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
      >
        <Text className="text-base text-texto">{seleccionada.etiqueta}</Text>
        <Text className="text-acento">{abierto ? '▲' : '▼'}</Text>
      </Pressable>

      {abierto && (
        <View
          className="overflow-hidden rounded-xl border border-acento bg-superficie"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: 6,
            zIndex: 20,
            elevation: 12,
          }}
        >
          {OPCIONES.map((opcion) => (
            <Pressable
              key={opcion.valor}
              className="p-3.5"
              onPress={() => {
                onChange(opcion.valor);
                setAbierto(false);
              }}
            >
              <Text className={`text-base ${opcion.valor === valor ? 'font-bold text-acento' : 'text-texto'}`}>
                {opcion.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}