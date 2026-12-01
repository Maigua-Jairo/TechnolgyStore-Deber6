import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useChatRoom } from '../../src/presentation/hooks/useChatRoom';
import { getProductUseCase } from '../../src/di/container';
import { Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { PinnedProductBanner } from '../../src/presentation/components/chat/PinnedProductBanner';
import { MessageBubble } from '../../src/presentation/components/chat/MessageBuble';
import { ChatInputBar } from '../../src/presentation/components/chat/ChatInputBar';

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
      className="flex-1 bg-fondo"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View className="flex-row items-center justify-between p-3">
        <Text className="text-xl font-bold text-texto">Consulta</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      {producto && <PinnedProductBanner nombre={producto.nombre} precio={producto.precio} />}
      {errorProducto && <Text className="text-rosa">{errorProducto}</Text>}

      {cargando ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator colorClassName="accent-acento" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-rosa">{error}</Text>
        </View>
      ) : (
        <FlatList
          data={ordenados}
          inverted
          keyExtractor={(m) => m.id}
          className="flex-1"
          contentContainerClassName="py-3"
          ListEmptyComponent={
            <Text className="mt-10 -scale-y-100 text-center text-muted">
              Haz tu primera pregunta sobre este producto
            </Text>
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