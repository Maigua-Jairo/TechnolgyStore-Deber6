import type {
  ImagenLocal,
  MediaRepository,
} from '../../repositories/MediaRepository';

export class SubirImagenUseCase {
  constructor(private readonly media: MediaRepository) {}

  ejecutar(ruta: string, imagen: ImagenLocal): Promise<string> {
    return this.media.subirImagen(ruta, imagen);
  }
}
