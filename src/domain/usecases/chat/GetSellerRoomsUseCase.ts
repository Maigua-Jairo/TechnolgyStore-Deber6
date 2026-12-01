import { ChatRepository } from '../../repositories/ChatRepository';
import { ChatRoom } from '../../entities/ChatRoom';
import { ResumenSala } from '../../entities/ResumenSala';
export class GetSellerRoomsUseCase {
  constructor(private readonly chat: ChatRepository) {}

ejecutar(vendedorId: string): Promise<ResumenSala[]> {
  return this.chat.obtenerSalasDelVendedor(vendedorId);
}
}