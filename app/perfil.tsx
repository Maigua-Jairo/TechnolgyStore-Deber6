import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/presentation/hooks/useAuth';
import { ScreenBackground } from '../src/presentation/components/common/ScreenBackground';
import { AuthTransition } from '../src/presentation/components/common/AuthTransition';
import { InfoRow } from '../src/presentation/components/common/profile/InfoRow';
import {
  IconoCorreo,
  IconoEstado,
  IconoFlechaAtras,
  IconoRol,
  IconoSalir,
} from '../src/presentation/components/common/Iconos';

const ACENTO = '#00F5D4';
const ROSA = '#FF2A85';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { usuario, cargando, cerrarSesion } = useAuth();
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  async function completarCierreSesion() {
    try {
      await cerrarSesion();
      router.dismissAll();
      router.replace('/(auth)/Login');
    } catch (e) {
      setCerrandoSesion(false);
      Alert.alert(
        'No se pudo cerrar sesión',
        e instanceof Error ? e.message : 'Intenta nuevamente.',
      );
    }
  }

  if (cerrandoSesion) {
    return (
      <AuthTransition
        mensaje="Cerrando sesión..."
        onComplete={() => {
          void completarCierreSesion();
        }}
      />
    );
  }

  if (cargando) {
    return (
      <View
        className="flex-1 items-center justify-center bg-fondo"
        style={{ backgroundColor: '#090A0F' }}
      >
        <ActivityIndicator color={ACENTO} />
      </View>
    );
  }

  if (!usuario) {
    return <Redirect href="/(auth)/Login" />;
  }

  const esVendedor = usuario.role === 'seller';
  const colorRol = esVendedor ? ROSA : ACENTO;
  const etiquetaRol = esVendedor ? 'Vendedor' : 'Cliente';
  const iniciales = usuario.nombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase();

  return (
    <View
      className="flex-1 bg-fondo"
      style={{ paddingTop: insets.top + 8, backgroundColor: '#090A0F' }}
    >
      <ScreenBackground />

      <View className="flex-row items-center justify-between px-4">
        <Pressable
          onPress={() => router.back()}
          className="h-12 w-12 items-center justify-center"
          accessibilityLabel="Volver"
        >
          <IconoFlechaAtras />
        </Pressable>

        <Text className="text-xl font-extrabold text-texto">Mi Perfil</Text>

        <View className="h-12 w-12" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 24,
          gap: 16,
          alignItems: 'stretch',
        }}
      >
        {/* Avatar con halo */}
        <View className="items-center gap-4">
          <View
            className="h-44 w-44 items-center justify-center rounded-full bg-superficie"
            style={{
              borderWidth: 3,
              borderColor: colorRol,
              boxShadow: `0px 0px 28px 6px ${colorRol}`,
            }}
          >
            <Text className="text-5xl font-extrabold text-texto">{iniciales}</Text>
          </View>

          <Text className="text-center text-2xl font-extrabold text-texto">
            {usuario.nombre}
          </Text>

          <View
            className="rounded-full px-5 py-2"
            style={{
              backgroundColor: colorRol,
              boxShadow: `0px 0px 14px 1px ${colorRol}`,
            }}
          >
            <Text className="font-bold text-fondo">{etiquetaRol}</Text>
          </View>
        </View>

        <View className="mt-6 gap-3">
          <InfoRow
            icono={<IconoCorreo />}
            etiqueta="Email"
            valor={usuario.email ?? 'Sin correo'}
          />
          <InfoRow
            icono={<IconoRol />}
            etiqueta="Rol"
            valor={etiquetaRol}
            colorValor={colorRol}
          />
          <InfoRow
            icono={<IconoEstado />}
            etiqueta="Estado"
            valor="Conectado"
            colorValor={ACENTO}
          />
        </View>

        <Pressable
          onPress={() => setCerrandoSesion(true)}
          className="mt-6 flex-row items-center justify-center gap-3 rounded-2xl border-2 p-4 active:opacity-80"
          style={{
            borderColor: ROSA,
            boxShadow: `0px 0px 16px 2px ${ROSA}`,
          }}
          accessibilityLabel="Cerrar sesión"
        >
          <IconoSalir />
          <Text className="text-base font-extrabold" style={{ color: ROSA }}>
            Cerrar Sesión
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}