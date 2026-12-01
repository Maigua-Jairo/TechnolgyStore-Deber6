import { ChatRepository } from '../../src/domain/repositories/ChatRepository';
import { ChatRoom } from '../../src/domain/entities/ChatRoom';
import { ContenidoMensaje, Message } from '../../src/domain/entities/Message';
import { ResumenSala } from '../../src/domain/entities/ResumenSala';

export class FakeChatRepository implements ChatRepository {
  enviados: { roomId: string; autorId: string; contenido: ContenidoMensaje }[] = [];
  mensajes: Message[] = [];

  async enviarMensaje(
    roomId: string,
    autorId: string,
    contenido: ContenidoMensaje,
  ): Promise<void> {
    this.enviados.push({ roomId, autorId, contenido });
  }

  async obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom> {
    throw new Error('No usado en esta prueba');
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ResumenSala[]> {
    throw new Error('No usado en esta prueba');
  }

  async obtenerMensajes(roomId: string): Promise<Message[]> {
    return this.mensajes.filter((mensaje) => mensaje.roomId === roomId);
  }

  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void {
    throw new Error('No usado en esta prueba');
  }
}