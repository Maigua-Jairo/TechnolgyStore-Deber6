import { Text, View } from 'react-native';

interface Props {
  texto: string;
  propio: boolean;
  hora: string;
}

export function MessageBubble({ texto, propio, hora }: Props) {
  return (
    <View className={`my-1 flex-row px-3 ${propio ? 'justify-end' : 'justify-start'}`}>
      <View className={`max-w-[78%] rounded-2xl p-3 ${propio ? 'bg-acento' : 'border border-acento bg-superficie'}`}>
        <Text className="text-[15px] text-texto">{texto}</Text>
        <Text className="mt-1 self-end text-[11px] text-muted">{hora}</Text>
      </View>
    </View>
  );
}