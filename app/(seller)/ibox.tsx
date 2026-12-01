import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useInbox } from '../../src/presentation/hooks/useInbox';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { colors } from '../../src/presentation/theme/colors';

export default function InboxScreen() {
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { salas, productos, cargando, error, reintentar } = useInbox(usuario?.id ?? '');

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Consultas activas</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator color={colors.acento} />
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.boton} onPress={reintentar}>
            <Text style={styles.textoBoton}>Reintentar</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={salas}
          keyExtractor={(s) => s.id}
          ListEmptyComponent={
            <Text style={styles.vacio}>Aún no tienes consultas de clientes</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.tarjeta}
              onPress={() =>
                router.push({
                  pathname: '/chat/[roomId]',
                  params: { roomId: item.id, productoId: item.productId },
                })
              }
            >
              <Text style={styles.nombre} numberOfLines={1}>
                {productos.get(item.productId)?.nombre ?? 'Producto'}
              </Text>
              <Text style={styles.detalle}>Toca para responder</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: colors.fondo },
  titulo: { color: colors.texto, fontSize: 24, fontWeight: '800', marginBottom: 16 },
  tarjeta: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: colors.superficie,
    borderLeftWidth: 3,
    borderLeftColor: colors.acento,
  },
  nombre: { color: colors.texto, fontSize: 16, fontWeight: '700' },
  detalle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  vacio: { color: colors.muted, textAlign: 'center', marginTop: 40 },
  error: { color: colors.rosa },
  boton: { padding: 12, borderRadius: 12, backgroundColor: colors.acento },
  textoBoton: { color: colors.fondo, fontWeight: '700' },
});