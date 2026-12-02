import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { Redirect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { RoleCombobox } from '../../src/presentation/components/common/RoleCombobox';
import { ScreenBackground } from '../../src/presentation/components/common/ScreenBackground';
import { AuthTransition } from '../../src/presentation/components/common/AuthTransition';
import { NeonInput } from '../../src/presentation/components/common/NeonInput';
import { NeonButton } from '../../src/presentation/components/common/NeonButton';
import { NexusLogo } from '../../src/presentation/components/common/NexusLogo';
import { Role } from '../../src/domain/entities/User';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { iniciarSesion, cargando, error, usuario } = useAuth();
  const [rol, setRol] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inicioSolicitado, setInicioSolicitado] = useState(false);
  const [falloAnimacionGaming, setFalloAnimacionGaming] = useState(false);

  async function onIngresar() {
    setInicioSolicitado(true);
    const inicioCorrecto = await iniciarSesion(rol, email.trim(), password);
    if (!inicioCorrecto) setInicioSolicitado(false);
  }

  if (usuario) {
    if (inicioSolicitado) {
      return (
        <AuthTransition
          mensaje="Iniciando sesión..."
          onComplete={() =>
            router.replace(
              usuario.role === 'client' ? '/(client)/catalog' : '/(seller)/ibox',
            )
          }
        />
      );
    }

    return (
      <Redirect
        href={usuario.role === 'client' ? '/(client)/catalog' : '/(seller)/ibox'}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-fondo"
      style={{ backgroundColor: '#090A0F' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenBackground />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 20,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center gap-2">
          {falloAnimacionGaming ? (
            <NexusLogo size={120} />
          ) : (
            <LottieView
              source={require('../../assets/Animaciones/gaming.json')}
              autoPlay
              loop
              onAnimationFailure={(mensaje) => {
                console.error('No se pudo cargar la animación gaming.', mensaje);
                setFalloAnimacionGaming(true);
              }}
              style={{ width: 120, height: 120 }}
              resizeMode="contain"
            />
          )}
          <Text
            className="text-4xl font-extrabold text-texto"
            style={{ letterSpacing: 4 }}
          >
            NEXUS GEAR
          </Text>
          <Text className="text-lg font-bold text-acento">Tu setup, al instante</Text>
        </View>

        <View className="mt-10 gap-5">
          <RoleCombobox valor={rol} onChange={setRol} />

          <NeonInput
            etiqueta="Correo electrónico"
            placeholder="Correo electrónico"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <NeonInput
            etiqueta="Contraseña"
            placeholder="Contraseña"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {error && <Text className="text-rosa">{error}</Text>}

          <NeonButton titulo="Ingresar" onPress={onIngresar} cargando={cargando} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}