import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';

interface NexusLogoProps {
  size?: number;
  color?: string;
}

export const NexusLogo: React.FC<NexusLogoProps> = ({
  size = 120,
  color = '#00F5D4',
}) => {
  return (
    <View
      className="items-center justify-center"
      style={{ boxShadow: `0px 0px 28px 6px ${color}` }}
    >
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        {/* Capa de trazo grueso y translúcido: da cuerpo al resplandor */}
        <G opacity={0.2}>
          <Path
            d="M36 42H84C93.9411 42 102 50.0589 102 60L106 82C107.5 90.5 101 98 92.5 98C87.5 98 83 95.5 80.5 91.5L74 81H46L39.5 91.5C37 95.5 32.5 98 27.5 98C19 98 12.5 90.5 14 82L18 60C18 50.0589 26.0589 42 36 42Z"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>

        {/* Contorno principal del mando */}
        <Path
          d="M36 42H84C93.9411 42 102 50.0589 102 60L106 82C107.5 90.5 101 98 92.5 98C87.5 98 83 95.5 80.5 91.5L74 81H46L39.5 91.5C37 95.5 32.5 98 27.5 98C19 98 12.5 90.5 14 82L18 60C18 50.0589 26.0589 42 36 42Z"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cruceta izquierda (D-Pad) */}
        <Path
          d="M36 55V69M29 62H43"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Botones de acción derechos */}
        <Circle cx="84" cy="55" r="2.5" stroke={color} strokeWidth="2.5" />
        <Circle cx="84" cy="69" r="2.5" stroke={color} strokeWidth="2.5" />
        <Circle cx="77" cy="62" r="2.5" stroke={color} strokeWidth="2.5" />
      </Svg>
    </View>
  );
};