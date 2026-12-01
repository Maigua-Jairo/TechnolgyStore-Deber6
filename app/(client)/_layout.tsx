import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';

export default function ClientLayout() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;
  if (usuario.role !== 'client') return <Redirect href="/(seller)/inbox" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}