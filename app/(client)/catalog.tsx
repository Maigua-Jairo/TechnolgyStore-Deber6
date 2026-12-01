import { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useCatalog } from '../../src/presentation/hooks/useCatalog';
import { getOrCreateRoomUseCase } from '../../src/di/container';
import { Categoria, Product } from '../../src/domain/entities/Product';
import { ProductCard } from '../../src/presentation/components/catalog/ProductCard';
import { SegmentedTabs } from '../../src/presentation/components/common/SegmentedTabs';
import { IconoPerfil } from '../../src/presentation/components/common/Iconos';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';
import { GamingLoader } from '../../src/presentation/components/common/GamingLoader';

const ACENTO = '#00F5D4';

const CATEGORIAS: { etiqueta: string; valor?: Categoria }[] = [
  { etiqueta: 'Todos' },
  { etiqueta: 'Laptops', valor: 'laptop' },
  { etiqueta: 'Celulares', valor: 'smartphone' },
  { etiqueta: 'Tablets', valor: 'tablet' },
  { etiqueta: 'Consolas', valor: 'consola' },
  { etiqueta: 'Monitores', valor: 'monitor' },
  { etiqueta: 'Teclados', valor: 'teclado' },
  { etiqueta: 'Mouse', valor: 'mouse' },
  { etiqueta: 'Audífonos', valor: 'audifonos' },
  { etiqueta: 'Almacenamiento', valor: 'almacenamiento' },
  { etiqueta: 'Accesorios', valor: 'accesorio' },
];

type Vista = 'catalogo' | 'chats';

const VISTAS: { valor: Vista; etiqueta: string }[] = [
  { valor: 'catalogo', etiqueta: 'Catálogo' },
  { valor: 'chats', etiqueta: 'Chats' },
];


export default function CatalogScreen() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const { productos, cargando, error, reintentar, seleccionarCategoria, categoria } = useCatalog();
  const [vista, setVista] = useState<Vista>('catalogo');
  const [creandoSala, setCreandoSala] = useState<string | null>(null);
  const [animacionListaCargada, setAnimacionListaCargada] = useState(false);

  async function consultarProducto(producto: Product) {
    if (!usuario || creandoSala) return;

    setCreandoSala(producto.id);
    try {
      const sala = await getOrCreateRoomUseCase.ejecutar(producto.id, usuario);
      router.push({
        pathname: '/chat/[roomId]',
        params: { roomId: sala.id, productoId: producto.id },
      });
    } catch (e) {
      Alert.alert(
        'No se pudo abrir la consulta',
        e instanceof Error ? e.message : 'Intenta nuevamente',
      );
    } finally {
      setCreandoSala(null);
    }
  }

  return (
    <View
      className="flex-1 gap-5 bg-fondo px-4"
      style={{
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom,
        backgroundColor: '#090A0F',
      }}
    >
      <ScreenBackground />
      {/* Encabezado */}
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-extrabold text-texto" style={{ letterSpacing: 1.5 }}>
          NEXUS GEAR
        </Text>

        <Pressable
          onPress={() => router.push('/perfil')}
          className="h-[52px] w-[52px] items-center justify-center rounded-full bg-acento"
          style={{ boxShadow: `0px 0px 18px 3px ${ACENTO}` }}
          accessibilityRole="button"
          accessibilityLabel="Perfil"
        >
          <IconoPerfil />
        </Pressable>
      </View>

      <SegmentedTabs opciones={VISTAS} valor={vista} onChange={setVista} />

      {vista === 'catalogo' ? (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingHorizontal: 16, paddingVertical: 16 }}
            style={{ flexGrow: 0, marginHorizontal: -16, backgroundColor: 'transparent' }}
          >
            {CATEGORIAS.map((opcion) => {
              const activa = categoria === opcion.valor;

              return (
                <Pressable
                  key={opcion.etiqueta}
                  onPress={() => seleccionarCategoria(opcion.valor)}
                  className={`rounded-full px-5 py-3 ${activa ? 'bg-acento' : 'bg-superficie'}`}
                  style={{
                    boxShadow: activa ? `0px 0px 14px 1px ${ACENTO}` : 'none',
                  }}
                >
                  <Text className={`text-base ${activa ? 'font-bold text-fondo' : 'text-muted'}`}>
                    {opcion.etiqueta}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {cargando || !animacionListaCargada ? (
            <View className="flex-1">
              <GamingLoader
                mensaje="Cargando productos..."
                color={ACENTO}
                onLoaded={() => setAnimacionListaCargada(true)}
                onFailure={(mensaje) => {
                  setAnimacionListaCargada(true);
                  Alert.alert('Animación no disponible', mensaje);
                }}
              />
            </View>
          ) : error ? (
            <View className="items-center gap-2.5 p-5">
              <Text className="text-center text-rosa">{error}</Text>
              <Pressable onPress={reintentar}>
                <Text className="font-bold text-acento">Reintentar</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={productos}
              keyExtractor={(p) => p.id}
              className="flex-1"
              contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
              ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
              ListEmptyComponent={
                <Text className="p-5 text-center text-muted">
                  No hay productos en esta categoría.
                </Text>
              }
              renderItem={({ item }) => (
                <ProductCard
                  producto={item}
                  onConsultar={consultarProducto}
                  deshabilitada={creandoSala !== null}
                />
              )}
            />
          )}
        </>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-center text-muted">
            Tus conversaciones aparecerán aquí.
          </Text>
        </View>
      )}
    </View>
  );
}