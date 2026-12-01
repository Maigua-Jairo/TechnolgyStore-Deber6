import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { RoleCombobox } from '../../src/presentation/components/common/RoleCombobox';
import { Role } from '../../src/domain/entities/User';

export default function LoginScreen() {
  const { iniciarSesion, cargando, error, usuario } = useAuth();
  const [rol, setRol] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function onIngresar() {
    await iniciarSesion(rol, email.trim(), password);
  }

  if (usuario) {
    return (
      <Redirect
        href={usuario.role === 'client' ? '/(client)/catalog' : '/(seller)/ibox'}
      />
    );
  }

  return (
    <View className="flex-1 justify-center gap-4 bg-fondo p-6">
      <Text className="text-3xl font-extrabold text-acento">Nexus Gear</Text>
      <Text className="mb-2 text-base text-muted">Ingresa para continuar</Text>

      <RoleCombobox valor={rol} onChange={setRol} />

      <TextInput
        className="rounded-xl border border-superficie bg-superficie p-3.5 text-base text-texto"
        placeholder="Correo"
        placeholderTextColorClassName="accent-muted"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        className="rounded-xl border border-superficie bg-superficie p-3.5 text-base text-texto"
        placeholder="Contraseña"
        placeholderTextColorClassName="accent-muted"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text className="text-rosa">{error}</Text>}

      <Pressable
        className="items-center rounded-xl bg-acento p-4 disabled:opacity-60"
        onPress={onIngresar}
        disabled={cargando}
      >
        {cargando ? (
          <ActivityIndicator colorClassName="accent-fondo" />
        ) : (
          <Text className="text-base font-bold text-fondo">Ingresar</Text>
        )}
      </Pressable>
    </View>
  );
}