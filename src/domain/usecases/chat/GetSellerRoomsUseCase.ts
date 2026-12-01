import { ChatRepository } from '../../repositories/ChatRepository';
import { ChatRoom } from '../../entities/ChatRoom';

export class GetSellerRoomsUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(vendedorId: string): Promise<ChatRoom[]> {
    return this.chat.obtenerSalasDelVendedor(vendedorId);
  }
}