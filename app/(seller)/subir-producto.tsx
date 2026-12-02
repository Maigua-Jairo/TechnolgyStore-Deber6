import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import LottieView from 'lottie-react-native';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Categoria } from '../../src/domain/entities/Product';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useSubirProducto } from '../../src/presentation/hooks/useSubirProducto';
import { IconoFlechaAtras, IconoImagen } from '../../src/presentation/components/common/Iconos';
import { NeonButton } from '../../src/presentation/components/common/NeonButton';
import { NeonInput } from '../../src/presentation/components/common/NeonInput';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';

const CATEGORIAS: { valor: Categoria; etiqueta: string }[] = [
  { valor: 'laptop', etiqueta: 'Laptops' },
  { valor: 'smartphone', etiqueta: 'Celulares' },
  { valor: 'tablet', etiqueta: 'Tablets' },
  { valor: 'consola', etiqueta: 'Consolas' },
  { valor: 'monitor', etiqueta: 'Monitores' },
  { valor: 'teclado', etiqueta: 'Teclados' },
  { valor: 'mouse', etiqueta: 'Mouse' },
  { valor: 'audifonos', etiqueta: 'Audífonos' },
  { valor: 'almacenamiento', etiqueta: 'Almacenamiento' },
  { valor: 'accesorio', etiqueta: 'Accesorios' },
];

const ACENTO = '#00F5D4';

export default function SubirProductoScreen() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const formulario = useSubirProducto(usuario?.id ?? '', productId);
  const uriImagen = formulario.imagen?.uri ?? formulario.imagenUrlExistente;
  const titulo = productId ? 'Actualizar producto' : 'Publicar producto';

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-fondo"
      style={{ backgroundColor: '#090A0F' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top}
    >
      <ScreenBackground />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 28,
          gap: 20,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          className="h-11 w-11 items-center justify-center self-start rounded-full bg-superficie"
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <IconoFlechaAtras />
        </Pressable>

        <View className="gap-2">
          <Text className="text-2xl font-extrabold text-texto">{titulo}</Text>
          <Text className="text-sm text-muted">
            Completa la información para que aparezca en el catálogo.
          </Text>
        </View>

        {formulario.cargandoProducto ? (
          <Text className="text-center text-muted">Cargando producto...</Text>
        ) : formulario.errorCarga ? (
          <Text className="text-rosa">{formulario.errorCarga}</Text>
        ) : (
          <View className="gap-5">
            <NeonInput
              etiqueta="Nombre del producto"
              placeholder="Ej. Laptop para gaming"
              value={formulario.nombre}
              onChangeText={formulario.setNombre}
              maxLength={120}
              returnKeyType="next"
            />

            <View className="gap-3">
              <Text className="text-sm text-muted">Categoría</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10, paddingVertical: 6 }}
              >
                {CATEGORIAS.map((opcion) => {
                  const seleccionada = formulario.categoria === opcion.valor;
                  return (
                    <Pressable
                      key={opcion.valor}
                      onPress={() => formulario.setCategoria(opcion.valor)}
                      className={`rounded-full px-4 py-3 ${
                        seleccionada ? 'bg-acento' : 'bg-superficie'
                      }`}
                      style={{
                        borderWidth: 1,
                        borderColor: seleccionada ? ACENTO : '#2A2D3A',
                      }}
                    >
                      <Text
                        className={`text-sm ${
                          seleccionada ? 'font-bold text-fondo' : 'text-muted'
                        }`}
                      >
                        {opcion.etiqueta}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <NeonInput
              etiqueta="Precio"
              placeholder="0.00"
              value={formulario.precio}
              onChangeText={formulario.setPrecio}
              keyboardType="decimal-pad"
              maxLength={12}
            />

            <View className="gap-3">
              <Text className="text-sm text-muted">Imagen del producto</Text>
              <Pressable
                onPress={() => void formulario.elegirImagen()}
                className="min-h-14 flex-row items-center justify-center gap-3 rounded-xl border-2 bg-superficie px-4 py-4 active:opacity-80"
                style={{
                  borderColor: '#2A2D3A',
                  boxShadow: '0px 0px 14px 1px rgba(0, 245, 212, 0.12)',
                }}
              >
                <IconoImagen color={ACENTO} />
                <Text className="font-bold text-acento">
                  {uriImagen ? 'Cambiar imagen' : 'Elegir de la galería'}
                </Text>
              </Pressable>

              {uriImagen && (
                <View
                  className="self-center overflow-hidden rounded-2xl border-2 bg-superficie"
                  style={{
                    width: 220,
                    height: 190,
                    borderColor: '#2A2D3A',
                  }}
                >
                  <Image
                    source={{ uri: uriImagen }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="contain"
                    transition={150}
                  />
                </View>
              )}
            </View>

            <NeonButton
              titulo={titulo}
              onPress={() => void formulario.guardar()}
              cargando={formulario.guardando}
            />
          </View>
        )}
      </ScrollView>

      {formulario.exito && (
        <View
          className="absolute inset-0 z-10 items-center justify-center px-6"
          style={{ backgroundColor: 'rgba(9, 10, 15, 0.96)' }}
        >
          <LottieView
            source={require('../../assets/Animaciones/Succes 1.json')}
            autoPlay
            loop={false}
            onAnimationFinish={(cancelada) => {
              if (!cancelada) router.back();
            }}
            onAnimationFailure={(mensaje) => {
              console.error('No se pudo cargar la animación de éxito.', mensaje);
            }}
            style={{ width: 220, height: 220 }}
            resizeMode="contain"
          />
          <Text className="mt-4 text-center text-2xl font-extrabold text-acento">
            {productId ? 'Producto actualizado' : 'Producto publicado'}
          </Text>
          <Text className="mt-2 text-center text-muted">
            {productId
              ? 'Los cambios se guardaron correctamente.'
              : 'El producto ya está disponible en el catálogo.'}
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-6 rounded-full bg-acento px-6 py-3"
            accessibilityRole="button"
          >
            <Text className="font-bold text-fondo">Continuar</Text>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
