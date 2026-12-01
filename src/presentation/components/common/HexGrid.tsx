import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  radio?: number;   // tamaño de cada hexágono en píxeles
  color?: string;
  opacidad?: number;
}

// Genera el trazo de todos los hexágonos en un solo string SVG
function construirRejilla(ancho: number, alto: number, radio: number): string {
  const ancho_hex = Math.sqrt(3) * radio; // distancia horizontal entre centros
  const alto_fila = 1.5 * radio;          // distancia vertical entre filas
  const filas = Math.ceil(alto / alto_fila) + 1;
  const columnas = Math.ceil(ancho / ancho_hex) + 2;
  const partes: string[] = [];

  // Un margen de una celda fuera de la pantalla evita huecos en los bordes
  for (let fila = -1; fila < filas; fila++) {
    const desfase = fila % 2 !== 0 ? ancho_hex / 2 : 0;

    for (let col = -1; col < columnas; col++) {
      const cx = col * ancho_hex + desfase;
      const cy = fila * alto_fila;

      for (let k = 0; k < 6; k++) {
        // Ángulos de -30° a 270° en pasos de 60°: hexágono de punta arriba
        const angulo = (Math.PI / 180) * (60 * k - 30);
        const x = cx + radio * Math.cos(angulo);
        const y = cy + radio * Math.sin(angulo);
        partes.push(`${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      partes.push('Z');
    }
  }

  return partes.join(' ');
}

export function HexGrid({
  radio = 28,
  color = '#00F5D4',
  opacidad = 0.08,
}: Props) {
  const { width, height } = useWindowDimensions();

  // Solo se recalcula si cambia el tamaño de la pantalla
  const trazo = useMemo(
    () => construirRejilla(width, height, radio),
    [width, height, radio],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Path d={trazo} stroke={color} strokeWidth={1} fill="none" opacity={opacidad} />
      </Svg>
    </View>
  );
}