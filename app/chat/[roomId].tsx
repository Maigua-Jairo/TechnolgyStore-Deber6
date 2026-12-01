import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useChatRoom } from '../../src/presentation/hooks/useChatRoom';
import { getProductUseCase } from '../../src/di/container';
import { Product } from '../../src/domain/entities/Product';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';
import { GamingLoader } from '../../src/presentation/components/common/GamingLoader';
import { ChatHeader } from '../../src/presentation/components/chat/ChatHeader';
import { PinnedProductBanner } from '../../src/presentation/components/chat/PinnedProductBanner';
import { WelcomeCard } from '../../src/presentation/components/chat/WelcomeCard';
import { MessageBubble } from '../../src/presentation/components/chat/MessageBubble';
import { ChatInputBar } from '../../src/presentation/components/chat/ChatInputBar';
import { StickerPanel } from '../../src/presentation/components/chat/StickerPanel';

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { roomId, productoId } = useLocalSearchParams<{ roomId: string; productoId: string }>();
  const { usuario } = useAuth();
  const { mensajes, cargando, error, enviar, enviarImagen } = useChatRoom(
    roomId,
    usuario?.id ?? '',
  );

  const [producto, setProducto] = useState<Product | null>(null);
  const [errorProducto, setErrorProducto] = useState<string | null>(null);
  const [stickersAbiertos, setStickersAbiertos] = useState(false);
  const [animacionListaCargada, setAnimacionListaCargada] = useState(false);

  useEffect(() => {
    let activo = true;

    if (!productoId) {
      setErrorProducto('No se indicó el producto de esta conversación.');
      return;
    }

    getProductUseCase
      .ejecutar(productoId)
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

  async function adjuntarImagen() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert('Permiso requerido', 'Activa el acceso a fotos para adjuntar imágenes.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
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
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, paddingBottom: insets.bottom, backgroundColor: '#090A0F' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <ScreenBackground intensidadHex={0.12} />

      <View style={{ paddingTop: insets.top + 8 }}>
        <ChatHeader titulo="Nexus Gear" subtitulo="En línea" />
        {producto && <PinnedProductBanner producto={producto} />}
        {errorProducto && <Text className="mx-4 mt-2 text-rosa">{errorProducto}</Text>}
      </View>

      <View className="mt-4 flex-1">
        {cargando || !animacionListaCargada ? (
          <GamingLoader
            mensaje="Cargando mensajes..."
            color="#00F5D4"
            onLoaded={() => setAnimacionListaCargada(true)}
            onFailure={(mensaje) => {
              setAnimacionListaCargada(true);
              Alert.alert('Animación no disponible', mensaje);
            }}
          />
        ) : error ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-center text-rosa">{error}</Text>
          </View>
        ) : mensajes.length === 0 ? (
          <View className="flex-1 justify-center">
            <WelcomeCard />
          </View>
        ) : (
          <FlatList
            data={mensajes}
            className="flex-1"
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ paddingVertical: 12 }}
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
      </View>

      <ChatInputBar
        onEnviarTexto={(texto) => enviar({ tipo: 'texto', texto })}
        onToggleStickers={() => setStickersAbiertos((v) => !v)}
        stickersAbiertos={stickersAbiertos}
        onAdjuntarImagen={adjuntarImagen}
      />

      {stickersAbiertos && (
        <StickerPanel
          onSeleccionar={(sticker) => {
            setStickersAbiertos(false);
            enviar({ tipo: 'sticker', mediaUrl: sticker.url });
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
}