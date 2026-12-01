import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
    <View className="flex-row items-end gap-2 border-t border-superficie bg-fondo p-2.5">
      <TextInput
        className="max-h-120px flex-1 rounded-xl bg-superficie p-3 text-texto"
        placeholder="Escribe tu pregunta..."
        placeholderTextColorClassName="accent-muted"
        value={texto}
        onChangeText={setTexto}
        multiline
      />
      <Pressable
        className="rounded-xl bg-acento px-4 py-3 disabled:opacity-40"
        onPress={enviar}
        disabled={!puedeEnviar}
      >
        <Text className="font-bold text-fondo">Enviar</Text>
      </Pressable>
    </View>
  );
}