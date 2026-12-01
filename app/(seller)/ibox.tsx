import { useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useInbox } from '../../src/presentation/hooks/useInbox';
import { useCatalog } from '../../src/presentation/hooks/useCatalog';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';
import { GamingLoader } from '../../src/presentation/components/common/GamingLoader';
import { SegmentedTabs } from '../../src/presentation/components/common/SegmentedTabs';
import { IconoPerfil, IconoSubir } from '../../src/presentation/components/common/Iconos';
import { SellerChatCard } from '../../src/presentation/components/seller/SellerChatCard';
import { SellerProductRow } from '../../src/presentation/components/seller/SellerProductRow';

const ROSA = '#FF2A85';

type Vista = 'productos' | 'chats';

const VISTAS: { valor: Vista; etiqueta: string }[] = [
  { valor: 'productos', etiqueta: 'Mis Productos' },
  { valor: 'chats', etiqueta: 'Chats' },
];

export default function SellerDashboard() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const inbox = useInbox(usuario?.id ?? '');
  const catalogo = useCatalog();
  const [vista, setVista] = useState<Vista>('chats');
  const [animacionListaCargada, setAnimacionListaCargada] = useState(false);

  function reportarErrorAnimacion(mensaje: string) {
    setAnimacionListaCargada(true);
    Alert.alert('Animación no disponible', mensaje);
  }

  function subirProducto() {
    // Pendiente: el formulario de alta de productos se implementa en la siguiente iteración
    Alert.alert('Próximamente', 'El alta de productos estará disponible pronto.');
  }

  return (
    <View
      className="flex-1 bg-fondo"
      style={{
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom,
        backgroundColor: '#090A0F',
      }}
    >
      <ScreenBackground />

      <View className="flex-1 gap-5 px-4">
        {/* Encabezado: título y perfil */}
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-extrabold text-texto" style={{ letterSpacing: 1.5 }}>
            NEXUS GEAR
          </Text>
          <Pressable
            onPress={() => router.push('/perfil')}
            className="h-[52px] w-[52px] items-center justify-center rounded-full"
            style={{
              backgroundColor: ROSA,
              boxShadow: `0px 0px 18px 3px ${ROSA}`,
            }}
            accessibilityRole="button"
            accessibilityLabel="Perfil"
          >
            <IconoPerfil color="#FFFFFF" />
          </Pressable>
        </View>

        <SegmentedTabs opciones={VISTAS} valor={vista} onChange={setVista} />

        <Pressable
          onPress={subirProducto}
          className="flex-row items-center gap-3 self-start rounded-2xl border-2 px-5 py-3 active:opacity-80"
          style={{
            borderColor: ROSA,
            boxShadow: `0px 0px 14px 1px ${ROSA}`,
          }}
        >
          <IconoSubir color={ROSA} />
          <Text className="text-base font-bold" style={{ color: ROSA }}>
            Subir Producto
          </Text>
        </Pressable>

        {vista === 'chats' ? (
          inbox.cargando || !animacionListaCargada ? (
            <GamingLoader
              mensaje="Cargando conversaciones..."
              color={ROSA}
              onLoaded={() => setAnimacionListaCargada(true)}
              onFailure={reportarErrorAnimacion}
            />
          ) : inbox.error ? (
            <View className="flex-1 items-center justify-center gap-3">
              <Text className="text-center text-rosa">{inbox.error}</Text>
              <Pressable onPress={inbox.reintentar}>
                <Text className="font-bold text-acento">Reintentar</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={inbox.salas}
              keyExtractor={(s) => s.id}
              className="flex-1"
              contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              ListEmptyComponent={
                <Text className="p-5 text-center text-muted">
                  Aún no tienes consultas de clientes.
                </Text>
              }
              renderItem={({ item }) => (
                <SellerChatCard
                  sala={item}
                  onPress={() =>
                    router.push({
                      pathname: '/chat/[roomId]',
                      params: { roomId: item.id, productoId: item.productoId },
                    })
                  }
                />
              )}
            />
          )
        ) : catalogo.cargando || !animacionListaCargada ? (
          <GamingLoader
            mensaje="Cargando productos..."
            color={ROSA}
            onLoaded={() => setAnimacionListaCargada(true)}
            onFailure={reportarErrorAnimacion}
          />
        ) : (
          <FlatList
            data={catalogo.productos}
            keyExtractor={(p) => p.id}
            className="flex-1"
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            renderItem={({ item }) => <SellerProductRow producto={item} />}
          />
        )}
      </View>
    </View>
  );
}