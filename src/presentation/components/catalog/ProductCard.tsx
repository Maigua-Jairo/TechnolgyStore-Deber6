import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';
import { colors } from '../../theme/colors';

interface Props {
  producto: Product;
  onPress: (producto: Product) => void;
  deshabilitada?: boolean;
}

export function ProductCard({ producto, onPress, deshabilitada = false }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.tarjeta,
        pressed && styles.presionada,
        deshabilitada && styles.deshabilitada,
      ]}
      onPress={() => onPress(producto)}
      disabled={deshabilitada}
    >
      <View style={styles.imagen}>
        <Text style={styles.inicial}>{producto.nombre.charAt(0)}</Text>
      </View>
      <Text style={styles.nombre} numberOfLines={2}>{producto.nombre}</Text>
      <Text style={styles.categoria}>{producto.categoria}</Text>
      <Text style={styles.precio}>${producto.precio.toFixed(2)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1,
    margin: 6,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.acento,
  },
  presionada: { opacity: 0.8 },
  deshabilitada: { opacity: 0.5 },
  imagen: {
    height: 90,
    borderRadius: 12,
    backgroundColor: colors.fondo,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  inicial: { color: colors.acento, fontSize: 32, fontWeight: '800' },
  nombre: { color: colors.texto, fontWeight: '700', fontSize: 14 },
  categoria: { color: colors.muted, fontSize: 12, marginTop: 2 },
  precio: { color: colors.acento, fontWeight: '700', marginTop: 6 },
});