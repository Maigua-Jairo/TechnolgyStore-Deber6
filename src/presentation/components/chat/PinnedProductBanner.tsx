import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  nombre: string;
  precio: number;
}

export function PinnedProductBanner({ nombre, precio }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>Consultando sobre</Text>
      <Text style={styles.nombre} numberOfLines={1}>{nombre}</Text>
      <Text style={styles.precio}>${precio.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.acento,
    backgroundColor: colors.superficie,
  },
  etiqueta: { color: colors.muted, fontSize: 12 },
  nombre: { color: colors.texto, fontSize: 16, fontWeight: '700' },
  precio: { color: colors.acento, fontSize: 14 },
});