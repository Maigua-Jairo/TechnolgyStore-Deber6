import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  onEnviar: (texto: string) => void;
}

export function ChatInputBar({ onEnviar }: Props) {
  const [texto, setTexto] = useState('');
  const puedeEnviar = texto.trim().length > 0;

  function enviar() {
    if (!puedeEnviar) return;
    onEnviar(texto);
    setTexto('');
  }

  return (
    <View style={styles.contenedor}>
      <TextInput
        style={styles.input}
        placeholder="Escribe tu pregunta..."
        placeholderTextColor={colors.muted}
        value={texto}
        onChangeText={setTexto}
        multiline
      />
      <Pressable
        style={[styles.boton, !puedeEnviar && styles.deshabilitado]}
        onPress={enviar}
        disabled={!puedeEnviar}
      >
        <Text style={styles.textoBoton}>Enviar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.superficie,
    backgroundColor: colors.fondo,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.superficie,
    color: colors.texto,
  },
  boton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.acento,
  },
  deshabilitado: { opacity: 0.4 },
  textoBoton: { color: colors.fondo, fontWeight: '700' },
});