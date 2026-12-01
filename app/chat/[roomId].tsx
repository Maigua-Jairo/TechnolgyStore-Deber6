import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getProductUseCase } from '../../src/di/container';
import type { Product } from '../../src/domain/entities/Product';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useChatRoom } from '../../src/presentation/hooks/useChatRoom';
import { ChatHeader } from '../../src/presentation/components/chat/ChatHeader';
import { ChatInputBar } from '../../src/presentation/components/chat/ChatInputBar';
import { MessageBubble } from '../../src/presentation/components/chat/MessageBubble';
import { PinnedProductBanner } from '../../src/presentation/components/chat/PinnedProductBanner';
import { StickerPanel } from '../../src/presentation/components/chat/StickerPanel';
import { WelcomeCard } from '../../src/presentation/components/chat/WelcomeCard';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { roomId, productoId } = useLocalSearchParams<{
    roomId: string;
    productoId?: string;
  }>();
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { mensajes, cargando, error, enviar, enviarImagen } = useChatRoom(
    roomId,
    usuario?.id ?? '',
  );
  const [stickersAbiertos, setStickersAbiertos] = useState(false);
  const [resultadoProducto, setResultadoProducto] = useState<{
    id: string;
    producto: Product | null;
    error: string | null;
  } | null>(null);

  const producto =
    resultadoProducto && resultadoProducto.id === productoId
      ? resultadoProducto.producto
      : null;
  const errorProducto = !productoId
    ? 'No se indicó el producto de esta conversación.'
    : resultadoProducto && resultadoProducto.id === productoId
      ? resultadoProducto.error
      : null;

  useEffect(() => {
    if (!productoId) return;

    let activo = true;

    getProductUseCase
      .ejecutar(productoId)
      .then((resultado) => {
        if (!activo) return;
        setResultadoProducto({ id: productoId, producto: resultado, error: null });
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setResultadoProducto({
          id: productoId,
          producto: null,
          error: e instanceof Error ? e.message : 'No se pudo cargar el producto.',
        });
      });

    return () => {
      activo = false;
    };
  }, [productoId]);

  async function adjuntarImagen() {
    setStickersAbiertos(false);

    try {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });

      if (resultado.canceled) return;
      const asset = resultado.assets[0];
      if (!asset) return;

      await enviarImagen({
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileName: asset.fileName ?? undefined,
      });
    } catch (e) {
      Alert.alert(
        'No se pudo adjuntar la imagen',
        e instanceof Error ? e.message : 'Intenta nuevamente.',
      );
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-fondo"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <ScreenBackground intensidadHex={0.12} />

      <View className="flex-row items-center pr-4" style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-1">
          <ChatHeader titulo={producto?.nombre ?? 'Consulta'} subtitulo="Chat en tiempo real" />
        </View>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>

      {producto && <PinnedProductBanner producto={producto} />}
      {errorProducto && <Text className="mx-4 mt-2 text-rosa">{errorProducto}</Text>}
      {error && <Text className="mx-4 mt-2 text-rosa">{error}</Text>}

      {cargando ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator colorClassName="accent-acento" />
        </View>
      ) : (
        <FlatList
          className="flex-1"
          contentContainerClassName="flex-grow py-3"
          data={mensajes.slice().reverse()}
          inverted
          keyExtractor={(mensaje) => mensaje.id}
          ListEmptyComponent={
            <View className="-scale-y-100">
              <WelcomeCard />
            </View>
          }
          renderItem={({ item }) => (
            <MessageBubble
              mensaje={item}
              propio={item.autorId === usuario?.id}
              hora={item.creadoEn.toLocaleTimeString('es-EC', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            />
          )}
        />
      )}

      {stickersAbiertos && (
        <StickerPanel
          onSeleccionar={(sticker) => {
            setStickersAbiertos(false);
            void enviar({ tipo: 'sticker', mediaUrl: sticker.url });
          }}
        />
      )}
      <ChatInputBar
        onEnviarTexto={(texto) => void enviar({ tipo: 'texto', texto })}
        onToggleStickers={() => setStickersAbiertos((abierto) => !abierto)}
        stickersAbiertos={stickersAbiertos}
        onAdjuntarImagen={() => void adjuntarImagen()}
      />
    </KeyboardAvoidingView>
  );
}
