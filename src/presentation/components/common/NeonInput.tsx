import { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

const ACENTO = '#00F5D4';

interface Props extends TextInputProps {
  etiqueta: string;
}

export function NeonInput({ etiqueta, style, onFocus, onBlur, ...props }: Props) {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View className="gap-2">
      <Text className="text-sm text-muted">{etiqueta}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#6B7280"
        onFocus={(e) => {
          setEnfocado(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setEnfocado(false);
          onBlur?.(e);
        }}
        className="rounded-xl bg-superficie text-base text-texto"
        style={[
          {
            height: 56,
            borderWidth: 1,
            borderColor: enfocado ? ACENTO : '#2A2D3A',
            paddingHorizontal: 16,
            paddingVertical: 0,
            textAlignVertical: 'center',
            includeFontPadding: false,
            boxShadow: enfocado ? `0px 0px 14px 1px ${ACENTO}` : 'none',
          },
          style,
        ]}
      />
    </View>
  );
}