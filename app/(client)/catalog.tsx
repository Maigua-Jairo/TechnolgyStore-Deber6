import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useCatalog } from '../../src/presentation/hooks/useCatalog';
import { getOrCreateRoomUseCase } from '../../src/di/container';
import { Categoria, Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { ProductCard } from '../../src/presentation/components/catalog/ProductCard';

const CATEGORIAS: { etiqueta: string; valor?: Categoria }[] = [
  { etiqueta: 'Todo' },
  { etiqueta: 'Laptops', valor: 'laptop' },
  { etiqueta: 'Celulares', valor: 'smartphone' },
  { etiqueta: 'Tablets', valor: 'tablet' },
  { etiqueta: 'Consolas', valor: 'consola' },
  { etiqueta: 'Monitores', valor: 'monitor' },
  { etiqueta: 'Teclados', valor: 'teclado' },
  { etiqueta: 'Mouse', valor: 'mouse' },
  { etiqueta: 'Audifonos', valor: 'audifonos' },
  { etiqueta: 'Almacenamiento', valor: 'almacenamiento' },
  { etiqueta: 'Accesorios', valor: 'accesorio' },
];

export default function CatalogScreen() {
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { productos, cargando, error, reintentar, seleccionarCategoria, categoria } = useCatalog();
  const [creandoSala, setCreandoSala] = useState<string | null>(null);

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
    <View className="flex-1 bg-fondo p-2.5">
      <View className="flex-row items-center justify-between">
        <Text className="my-2 text-2xl font-bold text-texto">Catálogo</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 py-2"
      >
        {CATEGORIAS.map((opcion) => (
          <Pressable
            key={opcion.etiqueta}
            className={`rounded-full px-3.5 py-2 ${categoria === opcion.valor ? 'bg-acento' : 'bg-superficie'}`}
            onPress={() => seleccionarCategoria(opcion.valor)}
          >
            <Text className={`text-[13px] ${categoria === opcion.valor ? 'font-bold text-fondo' : 'text-texto'}`}>
              {opcion.etiqueta}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {error && (
        <View className="items-center gap-2.5 p-5">
          <Text className="text-center text-rosa">{error}</Text>
          <Pressable onPress={reintentar}>
            <Text className="font-bold text-acento">Reintentar</Text>
          </Pressable>
        </View>
      )}

      {cargando ? (
        <View className="items-center gap-2.5 p-5">
          <ActivityIndicator colorClassName="accent-acento" />
          <Text className="p-5 text-center text-muted">Cargando productos...</Text>
        </View>
      ) : (
        <FlatList
          data={productos}
          numColumns={2}
          keyExtractor={(p) => p.id}
          className="flex-1"
          contentContainerClassName="pb-4"
          ListEmptyComponent={
            <Text className="p-5 text-center text-muted">No hay productos en esta categoría.</Text>
          }
          renderItem={({ item }) => (
            <ProductCard
              producto={item}
              onPress={consultarProducto}
              deshabilitada={creandoSala !== null}
            />
          )}
        />
      )}
    </View>
  );
}