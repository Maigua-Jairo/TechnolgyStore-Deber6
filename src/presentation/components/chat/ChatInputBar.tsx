import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { IconoEmoji, IconoEnviar, IconoClip } from '../common/Iconos';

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
    <View className="flex-row items-center gap-3 px-3 pb-3 pt-2">
      {/* Píldora compacta: una sola línea, altura fija */}
      <View
        className="h-[52px] flex-1 flex-row items-center rounded-full bg-superficie px-2"
        style={{ borderWidth: 1, borderColor: stickersAbiertos ? ACENTO : '#2A2D3A' }}
      >
        <Pressable
          onPress={onToggleStickers}
          className="h-10 w-10 items-center justify-center"
          accessibilityLabel="Abrir stickers"
        >
          <IconoEmoji color={stickersAbiertos ? ACENTO : '#9CA3AF'} size={22} />
        </Pressable>

        <TextInput
          className="flex-1 px-2 text-[15px] text-texto"
          placeholder="Escribe tu consulta"
          placeholderTextColor="#6B7280"
          value={texto}
          onChangeText={setTexto}
          onFocus={() => stickersAbiertos && onToggleStickers()}
          onSubmitEditing={enviar}
          returnKeyType="send"
          multiline={false}
        />

        <Pressable
          onPress={onAdjuntarImagen}
          className="h-10 w-10 items-center justify-center"
          accessibilityLabel="Adjuntar imagen"
        >
          <IconoClip size={22} color="#9CA3AF" />
        </Pressable>
      </View>

      {/* Botón de enviar, separado de la píldora */}
      <Pressable
        onPress={enviar}
        disabled={!puedeEnviar}
        accessibilityLabel="Enviar mensaje"
        className="h-12 w-12 items-center justify-center rounded-full bg-acento"
        style={{
          boxShadow: `0px 0px 16px 2px ${ACENTO}`,
          opacity: puedeEnviar ? 1 : 0.5,
        }}
      >
        <IconoEnviar size={20} />
      </Pressable>
    </View>
  );
}