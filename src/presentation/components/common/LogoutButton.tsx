import { Alert, Pressable, Text } from 'react-native';
import { router } from 'expo-router';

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
      className="rounded-[10px] border border-rosa px-3 py-2 disabled:opacity-50"
      onPress={() => void salir()}
      disabled={deshabilitado}
    >
      <Text className="text-[13px] font-semibold text-texto">Cerrar sesión</Text>
    </Pressable>
  );
}
