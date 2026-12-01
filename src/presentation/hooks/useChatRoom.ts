import { useEffect, useState } from 'react';
import { Message, ContenidoMensaje } from '../../domain/entities/Message';
import type { ImagenLocal } from '../../domain/repositories/MediaRepository';
import {
  getMessagesUseCase,
  watchMessagesUseCase,
  sendMessageUseCase,
  enviarImagenUseCase,
} from '../../di/container';

export function useChatRoom(roomId: string, autorId: string) {
  const [mensajes, setMensajes] = useState<Message[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    const cancelar = watchMessagesUseCase.ejecutar(roomId, (nuevo) => {
      if (!activo) return;
      setMensajes((previos) =>
        previos.some((m) => m.id === nuevo.id) ? previos : [...previos, nuevo],
      );
    });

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

  async function enviar(contenido: ContenidoMensaje) {
    setError(null);
    try {
      await sendMessageUseCase.ejecutar(roomId, autorId, contenido);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar');
    }
  }

  async function enviarImagen(imagen: ImagenLocal) {
    setError(null);
    try {
      await enviarImagenUseCase.ejecutar(roomId, autorId, imagen);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar la imagen');
    }
  }

  return { mensajes, cargando, error, enviar, enviarImagen };
}