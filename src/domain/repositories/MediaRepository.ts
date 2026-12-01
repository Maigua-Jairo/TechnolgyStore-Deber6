export interface ImagenLocal {
  uri: string;
  mimeType?: string;
  fileName?: string;
}

export interface MediaRepository {
  subirImagen(salaId: string, imagen: ImagenLocal): Promise<string>;
}