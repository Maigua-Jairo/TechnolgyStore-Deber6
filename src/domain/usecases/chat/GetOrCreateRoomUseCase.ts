import { NoAutorizadoError } from '../../errors/DomainErrors';
import { ChatRepository } from '../../repositories/ChatRepository';
import { User } from '../../entities/User';
import { ChatRoom } from '../../entities/ChatRoom';

export class GetOrCreateRoomUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(productId: string, cliente: User): Promise<ChatRoom> {
    // Regla de negocio: solo un cliente puede iniciar una consulta
    if (cliente.role !== 'client') {
      throw new NoAutorizadoError();
    }
    return this.chat.obtenerOCrearSala(productId, cliente.id);
  }
}