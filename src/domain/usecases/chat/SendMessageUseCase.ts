import { MensajeVacioError } from '../../errors/DomainErrors';
import { ChatRepository } from '../../repositories/ChatRepository';

export class SendMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(roomId: string, autorId: string, texto: string): Promise<void> {
    const limpio = texto.trim();

    if (limpio.length === 0) {
      throw new MensajeVacioError();
    }

    await this.chat.enviarMensaje(roomId, autorId, limpio);
  }
}