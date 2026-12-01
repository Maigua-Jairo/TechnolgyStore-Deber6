import type {
  ImagenLocal,
  MediaRepository,
} from '../../repositories/MediaRepository';
import { SendMessageUseCase } from './SendMessageUseCase';

export class EnviarImagenUseCase {
  constructor(
    private readonly media: MediaRepository,
    private readonly enviar: SendMessageUseCase,
  ) {}

  async ejecutar(salaId: string, autorId: string, imagen: ImagenLocal): Promise<void> {
    // Primero se sube el archivo; después se envía el mensaje con su URL
    const url = await this.media.subirImagen(salaId, imagen);
    await this.enviar.ejecutar(salaId, autorId, { tipo: 'imagen', mediaUrl: url });
  }
}