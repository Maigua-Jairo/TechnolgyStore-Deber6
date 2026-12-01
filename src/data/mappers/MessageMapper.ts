import type { Message } from '../../domain/entities/Message';
import type { MensajeRemoto } from '../contracts/ChatDataSource';

export function aMensaje(remoto: MensajeRemoto): Message {
  const base = {
    id: remoto.id,
    roomId: remoto.sala_id,
    autorId: remoto.autor_id,
    creadoEn: new Date(remoto.creado_en),
  };

  if (remoto.tipo === 'texto') {
    if (!remoto.texto?.trim()) {
      throw new Error(`El mensaje ${remoto.id} no contiene texto.`);
    }

    return { ...base, tipo: 'texto', texto: remoto.texto };
  }

  if (!remoto.media_url?.startsWith('https://')) {
    throw new Error(`El mensaje multimedia ${remoto.id} no contiene una URL HTTPS válida.`);
  }

  return { ...base, tipo: remoto.tipo, mediaUrl: remoto.media_url };
}