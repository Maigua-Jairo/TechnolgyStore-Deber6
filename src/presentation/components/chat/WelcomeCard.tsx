import { Text, View } from 'react-native';
import { IconoChatBienvenida } from '../common/Iconos';

const ACENTO = '#00F5D4';

export function WelcomeCard() {
  return (
    <View
      className="mx-4 items-center gap-4 rounded-3xl border-2 bg-superficie p-6"
      style={{ borderColor: '#2A2D3A' }}
    >
      <View style={{ boxShadow: `0px 0px 22px 4px ${ACENTO}` }}>
        <IconoChatBienvenida />
      </View>

      <Text className="text-center text-xl font-extrabold text-texto">
        ¡Bienvenido a Nexus Gear!
      </Text>

      <Text className="text-center text-base leading-6 text-muted">
        Consulta disponibilidad, envíos o especificaciones de este equipo en tiempo real.
      </Text>
    </View>
  );
}