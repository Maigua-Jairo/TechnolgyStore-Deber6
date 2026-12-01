import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../src/presentation/theme/colors';

export default function CatalogScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Catalogo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.fondo,
  },
  title: {
    color: colors.texto,
    fontSize: 24,
    fontWeight: '700',
  },
});
