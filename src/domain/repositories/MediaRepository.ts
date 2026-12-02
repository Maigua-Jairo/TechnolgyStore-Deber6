export interface ImagenLocal {
  uri: string;
  mimeType?: string;
  fileName?: string;
}

export interface MediaRepository {
  subirImagen(ruta: string, imagen: ImagenLocal): Promise<string>;
}