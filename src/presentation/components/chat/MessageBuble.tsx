import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  texto: string;
  propio: boolean;
  hora: string;
}

export function MessageBubble({ texto, propio, hora }: Props) {
  return (
    <View style={[styles.fila, propio ? styles.filaPropia : styles.filaAjena]}>
      <View style={[styles.burbuja, propio ? styles.propia : styles.ajena]}>
        <Text style={styles.texto}>{texto}</Text>
        <Text style={styles.hora}>{hora}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { paddingHorizontal: 12, marginVertical: 4, flexDirection: 'row' },
  filaPropia: { justifyContent: 'flex-end' },
  filaAjena: { justifyContent: 'flex-start' },
  burbuja: { maxWidth: '78%', padding: 12, borderRadius: 16 },
  propia: { backgroundColor: colors.acento },
  ajena: { backgroundColor: colors.superficie, borderWidth: 1, borderColor: colors.acento },
  texto: { color: colors.texto, fontSize: 15 },
  hora: { color: colors.muted, fontSize: 11, marginTop: 4, alignSelf: 'flex-end' },
});