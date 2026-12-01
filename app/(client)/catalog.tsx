import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useCatalog } from '../../src/presentation/hooks/useCatalog';
import { getOrCreateRoomUseCase } from '../../src/di/container';
import { Categoria, Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { ProductCard } from '../../src/presentation/components/catalog/ProductCard';
import { colors } from '../../src/presentation/theme/colors';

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
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Catálogo</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categorias}>
        {CATEGORIAS.map((opcion) => (
          <Pressable
            key={opcion.etiqueta}
            style={[styles.chip, categoria === opcion.valor && styles.chipActivo]}
            onPress={() => seleccionarCategoria(opcion.valor)}
          >
            <Text style={[styles.textoChip, categoria === opcion.valor && styles.textoChipActivo]}>
              {opcion.etiqueta}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {error && (
        <View style={styles.estado}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={reintentar}>
            <Text style={styles.reintentar}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator color={colors.acento} />
          <Text style={styles.textoEstado}>Cargando productos...</Text>
        </View>
      ) : (
        <FlatList
          data={productos}
          numColumns={2}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.productos}
          ListEmptyComponent={
            <Text style={styles.textoEstado}>No hay productos en esta categoría.</Text>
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

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 10, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { color: colors.texto, fontSize: 24, fontWeight: '700', marginVertical: 8 },
  categorias: { gap: 8, paddingVertical: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.superficie },
  chipActivo: { backgroundColor: colors.acento },
  textoChip: { color: colors.texto, fontSize: 13 },
  textoChipActivo: { color: colors.fondo, fontWeight: '700' },
  estado: { alignItems: 'center', gap: 10, padding: 20 },
  textoEstado: { color: colors.muted, textAlign: 'center', padding: 20 },
  error: { color: colors.rosa, textAlign: 'center' },
  reintentar: { color: colors.acento, fontWeight: '700' },
  productos: { paddingBottom: 16 },
});