import { ChatRepository } from '../../src/domain/repositories/ChatRepository';
import { ChatRoom } from '../../src/domain/entities/ChatRoom';
import { Message } from '../../src/domain/entities/Message';

export class FakeChatRepository implements ChatRepository {
  enviados: { roomId: string; autorId: string; texto: string }[] = [];

  async enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void> {
    this.enviados.push({ roomId, autorId, texto });
  }

  async obtenerOCrearSala(productId: string, clienteId: string, vendedorId: string): Promise<ChatRoom> {
    throw new Error('No usado en esta prueba');
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]> {
    throw new Error('No usado en esta prueba');
  }

  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void {
    throw new Error('No usado en esta prueba');
  }
}