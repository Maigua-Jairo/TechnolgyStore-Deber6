import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';

export default function SellerLayout() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;
  if (usuario.role !== 'seller') return <Redirect href="/(client)/catalog/index" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}