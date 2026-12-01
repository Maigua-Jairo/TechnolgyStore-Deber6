import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../src/presentation/theme/colors';

export default function ChatRoomScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat</Text>
      <Text style={styles.message}>La conversacion aparecera aqui.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.fondo,
  },
  title: {
    color: colors.texto,
    fontSize: 24,
    fontWeight: '700',
  },
  message: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 16,
    textAlign: 'center',
  },
});