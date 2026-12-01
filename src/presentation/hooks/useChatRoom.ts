import { useEffect, useState } from 'react';
import { Message } from '../../domain/entities/Message';
import { getMessagesUseCase, watchMessagesUseCase, sendMessageUseCase } from '../../di/container';

export function useChatRoom(roomId: string, autorId: string) {
  const [mensajes, setMensajes] = useState<Message[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    // 1. Suscribirse primero, para no perder mensajes que lleguen durante la carga
    const cancelar = watchMessagesUseCase.ejecutar(roomId, (nuevo) => {
      if (!activo) return;
      setMensajes((previos) =>
        previos.some((m) => m.id === nuevo.id) ? previos : [...previos, nuevo],
      );
    });

    // 2. Luego cargar el historial
    getMessagesUseCase
      .ejecutar(roomId)
      .then((historial) => {
        if (!activo) return;
        setMensajes((previos) => {
          const ids = new Set(historial.map((m) => m.id));
          return [...historial, ...previos.filter((m) => !ids.has(m.id))];
        });
      })
      .catch((e) => activo && setError(e instanceof Error ? e.message : 'Error'))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
      cancelar();
    };
  }, [roomId]);

  async function enviar(texto: string) {
    try {
      await sendMessageUseCase.ejecutar(roomId, autorId, texto);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar');
    }
  }

  return { mensajes, cargando, error, enviar };
}