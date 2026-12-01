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
  return {
    id: remoto.id,
    roomId: remoto.sala_id,
    autorId: remoto.autor_id,
    texto: remoto.texto,
    creadoEn: new Date(remoto.creado_en),
  };
}