import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useInbox } from '../../src/presentation/hooks/useInbox';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';

export default function InboxScreen() {
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { salas, productos, cargando, error, reintentar } = useInbox(usuario?.id ?? '');

  return (
    <View className="flex-1 bg-fondo p-4">
      <View className="flex-row items-center justify-between">
        <Text className="mb-4 text-2xl font-extrabold text-texto">Consultas activas</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>

      {cargando ? (
        <View className="flex-1 items-center justify-center gap-3 bg-fondo">
          <ActivityIndicator colorClassName="accent-acento" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center gap-3 bg-fondo">
          <Text className="text-rosa">{error}</Text>
          <Pressable className="rounded-xl bg-acento p-3" onPress={reintentar}>
            <Text className="font-bold text-fondo">Reintentar</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={salas}
          keyExtractor={(s) => s.id}
          className="flex-1"
          ListEmptyComponent={
            <Text className="mt-10 text-center text-muted">Aún no tienes consultas de clientes</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              className="mb-3 rounded-2xl border-l-[3px] border-acento bg-superficie p-4"
              onPress={() =>
                router.push({
                  pathname: '/chat/[roomId]',
                  params: { roomId: item.id, productoId: item.productId },
                })
              }
            >
              <Text className="text-base font-bold text-texto" numberOfLines={1}>
                {productos.get(item.productId)?.nombre ?? 'Producto'}
              </Text>
              <Text className="mt-1 text-[13px] text-muted">Toca para responder</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}