import type { ChatRepository } from '../../domain/repositories/ChatRepository';
import type { ChatRoom } from '../../domain/entities/ChatRoom';
import type { ResumenSala } from '../../domain/entities/ResumenSala';
import type { ContenidoMensaje, Message } from '../../domain/entities/Message';
import type { ChatDataSource, NuevoMensajeRemoto } from '../contracts/ChatDataSource';
import { aMensaje } from '../mappers/MessageMapper';
import { aResumen, aSala } from '../mappers/RoomMapper';

export class ChatRepositoryImpl implements ChatRepository {
  constructor(private readonly datasource: ChatDataSource) {}

  async obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom> {
    return aSala(await this.datasource.obtenerOCrearSala(productId, clienteId));
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ResumenSala[]> {
    const remotas = await this.datasource.obtenerSalasDelVendedor(vendedorId);
    return remotas.map(aResumen);
  }

  async obtenerMensajes(roomId: string): Promise<Message[]> {
    const mensajes = await this.datasource.obtenerMensajes(roomId);
    return mensajes.map(aMensaje);
  }

  async enviarMensaje(roomId: string, autorId: string, contenido: ContenidoMensaje): Promise<void> {
    const payload: NuevoMensajeRemoto =
      contenido.tipo === 'texto'
        ? { tipo: 'texto', texto: contenido.texto, media_url: null }
        : { tipo: contenido.tipo, texto: null, media_url: contenido.mediaUrl };

    await this.datasource.insertarMensaje(roomId, autorId, payload);
  }

  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void {
    return this.datasource.suscribirse(roomId, (remoto) => onMensaje(aMensaje(remoto)));
  }
}