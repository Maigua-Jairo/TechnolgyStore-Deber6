import type {
  ImagenLocal,
  MediaRepository,
} from '../../domain/repositories/MediaRepository';
import { SupabaseMediaDataSource } from '../supabase/SupabaseMediaDataSource';

export class MediaRepositoryImpl implements MediaRepository {
  constructor(private readonly datasource: SupabaseMediaDataSource) {}

  subirImagen(salaId: string, imagen: ImagenLocal): Promise<string> {
    return this.datasource.subirImagen(salaId, imagen);
  }
}