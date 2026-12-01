import type { ChatRoom } from '../../domain/entities/ChatRoom';
import type { Message } from '../../domain/entities/Message';
import type { MensajeRemoto, SalaRemota } from '../contracts/ChatDataSource';

export function aSala(remota: SalaRemota): ChatRoom {
  return {
    id: remota.id,
    productId: remota.producto_id,
    clienteId: remota.cliente_id,
    vendedorId: remota.vendedor_id,
  };
}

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