import type {
  ImagenLocal,
  MediaRepository,
} from '../../domain/repositories/MediaRepository';
import { SupabaseMediaDataSource } from '../supabase/SupabaseMediaDataSource';

export class MediaRepositoryImpl implements MediaRepository {
  constructor(private readonly datasource: SupabaseMediaDataSource) {}

  subirImagen(ruta: string, imagen: ImagenLocal): Promise<string> {
    return this.datasource.subirImagen(ruta, imagen);
  }
}