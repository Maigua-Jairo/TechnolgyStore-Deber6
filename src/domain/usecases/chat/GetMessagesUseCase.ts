import { ChatRepository } from '../../repositories/ChatRepository';
import { Message } from '../../entities/Message';

export class GetMessagesUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(roomId: string): Promise<Message[]> {
    return this.chat.obtenerMensajes(roomId);
  }
}