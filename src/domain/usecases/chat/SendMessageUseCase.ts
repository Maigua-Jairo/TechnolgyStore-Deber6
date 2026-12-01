import { MediaInvalidaError, MensajeVacioError } from '../../errors/DomainErrors';
import { ChatRepository } from '../../repositories/ChatRepository';
import { ContenidoMensaje } from '../../entities/Message';

export class SendMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(roomId: string, autorId: string, contenido: ContenidoMensaje): Promise<void> {
    if (contenido.tipo === 'texto') {
      const limpio = contenido.texto.trim();
      if (limpio.length === 0) throw new MensajeVacioError();
      await this.chat.enviarMensaje(roomId, autorId, { tipo: 'texto', texto: limpio });
      return;
    }

    // Regla: solo aceptamos URLs seguras para stickers e imágenes
    if (!contenido.mediaUrl.startsWith('https://')) {
      throw new MediaInvalidaError();
    }
    await this.chat.enviarMensaje(roomId, autorId, contenido);
  }
}