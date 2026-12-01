import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { RoleCombobox } from '../../src/presentation/components/common/RoleCombobox';
import { Role } from '../../src/domain/entities/User';
import { colors } from '../../src/presentation/theme/colors';

export default function LoginScreen() {
  const { iniciarSesion, cargando, error, usuario } = useAuth();
  const [rol, setRol] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function onIngresar() {
    await iniciarSesion(rol, email.trim(), password);
  }

  // Cuando el login termina, navega según el rol del usuario ya validado
  if (usuario) {
    router.replace(usuario.role === 'client' ? '/(client)/catalog/index' : '/(seller)/inbox');
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Nexus Gear</Text>
      <Text style={styles.subtitulo}>Ingresa para continuar</Text>

      <RoleCombobox valor={rol} onChange={setRol} />

      <TextInput
        style={styles.input}
        placeholder="Correo"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.boton, cargando && styles.botonDeshabilitado]}
        onPress={onIngresar}
        disabled={cargando}
      >
        {cargando ? (
          <ActivityIndicator color={colors.fondo} />
        ) : (
          <Text style={styles.textoBoton}>Ingresar</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: colors.fondo,
  },
  titulo: { color: colors.acento, fontSize: 32, fontWeight: '800' },
  subtitulo: { color: colors.muted, fontSize: 16, marginBottom: 8 },
  input: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.superficie,
    backgroundColor: colors.superficie,
    color: colors.texto,
    fontSize: 16,
  },
  error: { color: colors.rosa },
  boton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.acento,
  },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: colors.fondo, fontWeight: '700', fontSize: 16 },
});