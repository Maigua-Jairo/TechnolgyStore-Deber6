import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useChatRoom } from '../../src/presentation/hooks/useChatRoom';
import { getProductUseCase } from '../../src/di/container';
import { Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { PinnedProductBanner } from '../../src/presentation/components/chat/PinnedProductBanner';
import { MessageBubble } from '../../src/presentation/components/chat/MessageBuble';
import { ChatInputBar } from '../../src/presentation/components/chat/ChatInputBar';
import { colors } from '../../src/presentation/theme/colors';

export default function ChatRoomScreen() {
  const { roomId, productoId } = useLocalSearchParams<{ roomId: string; productoId: string }>();
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { mensajes, cargando, error, enviar } = useChatRoom(roomId, usuario?.id ?? '');
  const [producto, setProducto] = useState<Product | null>(null);
  const [errorProducto, setErrorProducto] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    const productoSolicitado = productoId
      ? getProductUseCase.ejecutar(productoId)
      : Promise.reject(new Error('No se indicó el producto de esta conversación.'));

    productoSolicitado
      .then((resultado) => {
        if (!activo) return;
        setProducto(resultado);
        setErrorProducto(null);
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setProducto(null);
        setErrorProducto(e instanceof Error ? e.message : 'No se pudo cargar el producto.');
      });

    return () => {
      activo = false;
    };
  }, [productoId]);

  const ordenados = mensajes;

  return (
    <KeyboardAvoidingView
      style={styles.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Consulta</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      {producto && <PinnedProductBanner nombre={producto.nombre} precio={producto.precio} />}
      {errorProducto && <Text style={styles.error}>{errorProducto}</Text>}

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator color={colors.acento} />
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={ordenados}
          inverted
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.vacio}>Haz tu primera pregunta sobre este producto</Text>
          }
          renderItem={({ item }) => (
            <MessageBubble
              texto={item.texto}
              propio={item.autorId === usuario?.id}
              hora={item.creadoEn.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}
            />
          )}
        />
      )}

      <ChatInputBar onEnviar={enviar} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
  titulo: { color: colors.texto, fontSize: 20, fontWeight: '700' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  lista: { paddingVertical: 12 },
  vacio: { color: colors.muted, textAlign: 'center', marginTop: 40, transform: [{ scaleY: -1 }] },
  error: { color: colors.rosa },
});