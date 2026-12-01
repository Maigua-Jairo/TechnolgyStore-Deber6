import { MediaInvalidaError } from '../../domain/errors/DomainErrors';
import type { ImagenLocal } from '../../domain/repositories/MediaRepository';
import { supabase } from './SupabaseClient';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
const BUCKET = 'chat-media';
const FORMATOS_IMAGEN: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MIME_POR_EXTENSION: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function obtenerMimeType(imagen: ImagenLocal): string {
  const mimeType = imagen.mimeType?.toLowerCase();
  if (mimeType && !mimeType.startsWith('image/')) {
    throw new MediaInvalidaError();
  }
  if (mimeType && FORMATOS_IMAGEN[mimeType]) return mimeType;

  const origen = imagen.fileName ?? imagen.uri.split(/[?#]/, 1)[0];
  const extension = origen.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase();
  const mimePorExtension = extension ? MIME_POR_EXTENSION[extension] : undefined;
  if (mimePorExtension) return mimePorExtension;

  throw new MediaInvalidaError();
}

export class SupabaseMediaDataSource {
  async subirImagen(salaId: string, imagen: ImagenLocal): Promise<string> {
    const mimeType = obtenerMimeType(imagen);
    const base64 = await FileSystem.readAsStringAsync(imagen.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const bytes = decode(base64);
    if (bytes.byteLength === 0) {
      throw new Error('La imagen seleccionada está vacía');
    }

    const ruta = `${salaId}/${Date.now()}.${FORMATOS_IMAGEN[mimeType]}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(ruta, bytes, { contentType: mimeType, upsert: false });

    if (error) throw new Error('No se pudo subir la imagen');

    return supabase.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
  }
}