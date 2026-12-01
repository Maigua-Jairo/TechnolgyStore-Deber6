import { MediaInvalidaError, MensajeVacioError } from '../../errors/DomainErrors';
import type { ChatRepository } from '../../repositories/ChatRepository';
import type { ContenidoMensaje } from '../../entities/Message';

export class SendMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(roomId: string, autorId: string, contenido: ContenidoMensaje): Promise<void> {
    if (contenido.tipo === 'texto') {
      const limpio = contenido.texto.trim();
      if (limpio.length === 0) throw new MensajeVacioError();
      await this.chat.enviarMensaje(roomId, autorId, { tipo: 'texto', texto: limpio });
      return;
    }

    let url: URL;
    try {
      url = new URL(contenido.mediaUrl);
    } catch {
      throw new MediaInvalidaError();
    }

    if (url.protocol !== 'https:' || !url.hostname) {
      throw new MediaInvalidaError();
    }
    await this.chat.enviarMensaje(roomId, autorId, contenido);
  }
}