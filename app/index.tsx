import { Redirect } from 'expo-router';
import { useAuth } from '../src/presentation/hooks/useAuth';

export default function Index() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;

  return <Redirect href={usuario.role === 'client' ? '/(client)/catalog/index' : '/(seller)/inbox'} />;
}