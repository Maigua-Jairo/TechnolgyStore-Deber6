import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../../theme/colors';

interface Props {
  cerrarSesion: () => Promise<void>;
  deshabilitado?: boolean;
}

export function LogoutButton({ cerrarSesion, deshabilitado = false }: Props) {
  async function salir() {
    try {
      await cerrarSesion();
      router.replace('/(auth)/Login');
    } catch (e) {
      Alert.alert(
        'No se pudo cerrar sesión',
        e instanceof Error ? e.message : 'Intenta nuevamente.',
      );
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Cerrar sesión"
      style={[styles.boton, deshabilitado && styles.deshabilitado]}
      onPress={() => void salir()}
      disabled={deshabilitado}
    >
      <Text style={styles.texto}>Cerrar sesión</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.rosa,
  },
  deshabilitado: { opacity: 0.5 },
  texto: { color: colors.texto, fontSize: 13, fontWeight: '600' },
});
