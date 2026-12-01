import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { IconoEmoji, IconoEnviar, IconoImagen } from '../common/Iconos';

const ACENTO = '#00F5D4';

interface Props {
  onEnviarTexto: (texto: string) => void;
  onToggleStickers: () => void;
  stickersAbiertos: boolean;
  onAdjuntarImagen: () => void;
}

export function ChatInputBar({
  onEnviarTexto,
  onToggleStickers,
  stickersAbiertos,
  onAdjuntarImagen,
}: Props) {
  const [texto, setTexto] = useState('');
  const puedeEnviar = texto.trim().length > 0;

  function enviar() {
    if (!puedeEnviar) return;
    onEnviarTexto(texto);
    setTexto('');
  }

  return (
    <View className="flex-row items-end gap-3 px-4 pb-4 pt-2">
      <View
        className="flex-1 flex-row items-end rounded-full border bg-superficie px-2 py-1.5"
        style={{ borderColor: stickersAbiertos ? ACENTO : '#2A2D3A' }}
      >
        <Pressable
          onPress={onToggleStickers}
          className="p-2.5"
          accessibilityRole="button"
          accessibilityLabel="Abrir stickers"
        >
          <IconoEmoji color={stickersAbiertos ? ACENTO : '#9CA3AF'} />
        </Pressable>

        <Pressable
          onPress={onAdjuntarImagen}
          className="p-2.5"
          accessibilityRole="button"
          accessibilityLabel="Adjuntar imagen"
        >
          <IconoImagen />
        </Pressable>

        <TextInput
          className="max-h-[120px] flex-1 px-2 py-2.5 text-base text-texto"
          placeholder="Escribe tu consulta..."
          placeholderTextColor="#6B7280"
          value={texto}
          onChangeText={setTexto}
          onFocus={() => {
            if (stickersAbiertos) onToggleStickers();
          }}
          multiline
        />
      </View>

      <Pressable
        onPress={enviar}
        disabled={!puedeEnviar}
        accessibilityRole="button"
        accessibilityLabel="Enviar mensaje"
        className="h-[52px] w-[52px] items-center justify-center rounded-full bg-acento"
        style={{
          boxShadow: `0px 0px 18px 3px ${ACENTO}`,
          opacity: puedeEnviar ? 1 : 0.5,
        }}
      >
        <IconoEnviar />
      </Pressable>
    </View>
  );
}
