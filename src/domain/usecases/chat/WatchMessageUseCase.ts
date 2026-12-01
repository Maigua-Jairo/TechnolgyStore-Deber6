import type { Message } from '../../entities/Message';
import type { ChatRepository } from '../../repositories/ChatRepository';

export class WatchMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(roomId: string, onMensaje: (mensaje: Message) => void): () => void {
    return this.chat.suscribirseAMensajes(roomId, onMensaje);
  }
}