import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconoProps {
  size?: number;
  color?: string;
}

export function IconoFlechaAtras({ size = 24, color = '#FFFFFF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M11 6l-6 6 6 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconoEnviar({ size = 22, color = '#090A0F' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M2.5 11.2L21 3l-8.2 18.5-2.3-7.3z" fill={color} />
    </Svg>
  );
}

export function IconoEmoji({ size = 24, color = '#9CA3AF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} />
      <Circle cx="9" cy="10" r="1.2" fill={color} />
      <Circle cx="15" cy="10" r="1.2" fill={color} />
      <Path d="M8.5 14.5a4 4 0 007 0" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function IconoImagen({ size = 24, color = '#9CA3AF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth={2} />
      <Circle cx="8.5" cy="8.5" r="1.5" fill={color} />
      <Path d="M21 15l-5-5L5 21" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconoChatBienvenida({ size = 72, color = '#00F5D4' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <Path
        d="M14 22H50a6 6 0 016 6V48a6 6 0 01-6 6H30l-10 8v-8h-6a6 6 0 01-6-6V28a6 6 0 016-6z"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Circle cx="24" cy="38" r="2" fill={color} />
      <Circle cx="32" cy="38" r="2" fill={color} />
      <Circle cx="40" cy="38" r="2" fill={color} />
      <Path
        d="M56 38h4a6 6 0 016 6v10a6 6 0 01-6 6h-2v6l-8-6h-2"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d="M64 8l1.5 4.5L70 14l-4.5 1.5L64 20l-1.5-4.5L58 14l4.5-1.5z"
        fill={color}
      />
    </Svg>
  );
}
export function IconoPerfil({ size = 26, color = '#090A0F' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="4" fill={color} />
      <Path d="M4 21C4 16.5 7.5 14 12 14C16.5 14 20 16.5 20 21Z" fill={color} />
    </Svg>
  );
}

export function IconoSubir({ size = 22, color = '#FF2A85' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 16V4M7 9l5-5 5 5M4 20h16"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function IconoCorreo({ size = 24, color = '#FFFFFF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="14" rx="2" stroke={color} strokeWidth={2} />
      <Path d="M3 7l9 6 9-6" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconoRol({ size = 24, color = '#FFFFFF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="8" r="4" stroke={color} strokeWidth={2} />
      <Path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M16 12l2 2 4-4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconoEstado({ size = 24, color = '#00F5D4' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="2" fill={color} />
      <Path d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.5 5.5a9 9 0 000 13M18.5 5.5a9 9 0 010 13" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function IconoSalir({ size = 22, color = '#FF2A85' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 17l5-5-5-5M15 12H3M14 4h5a2 2 0 012 2v12a2 2 0 01-2 2h-5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
} 
export function IconoClip({ size = 24, color = '#9CA3AF' }: IconoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.4 11.1l-8.5 8.5a5 5 0 01-7.1-7.1l8.5-8.5a3.5 3.5 0 015 5l-8.5 8.5a2 2 0 01-2.8-2.8l7.8-7.8"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}