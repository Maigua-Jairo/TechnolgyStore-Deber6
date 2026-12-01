import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Role } from '../../../domain/entities/User';
import { colors } from '../../theme/colors';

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
    <View style={styles.contenedor}>
      <Pressable style={styles.cabecera} onPress={() => setAbierto(!abierto)}>
        <Text style={styles.texto}>{seleccionada.etiqueta}</Text>
        <Text style={styles.flecha}>{abierto ? '▲' : '▼'}</Text>
      </Pressable>

      {abierto && (
        <View style={styles.lista}>
          {OPCIONES.map((opcion) => (
            <Pressable
              key={opcion.valor}
              style={styles.opcion}
              onPress={() => {
                onChange(opcion.valor);
                setAbierto(false);
              }}
            >
              <Text style={[styles.texto, opcion.valor === valor && styles.activa]}>
                {opcion.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', zIndex: 10 },
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.acento,
    backgroundColor: colors.superficie,
  },
  lista: {
    marginTop: 6,
    borderRadius: 12,
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.acento,
    overflow: 'hidden',
  },
  opcion: { padding: 14 },
  texto: { color: colors.texto, fontSize: 16 },
  flecha: { color: colors.acento },
  activa: { color: colors.acento, fontWeight: '700' },
});