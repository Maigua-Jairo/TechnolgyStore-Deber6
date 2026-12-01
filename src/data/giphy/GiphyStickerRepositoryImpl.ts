import { Sticker, StickerRepository } from '../../domain/repositories/StickerRepository';

const BASE = 'https://api.giphy.com/v1/stickers';
const API_KEY = process.env.EXPO_PUBLIC_GIPHY_API_KEY;

interface ItemGiphy {
  id: string;
  images: { fixed_height: { url: string; width: string; height: string } };
}

async function pedir(ruta: string, consulta?: string): Promise<Sticker[]> {
  if (!API_KEY) throw new Error('Falta EXPO_PUBLIC_GIPHY_API_KEY en .env');

  const qs = [
    `api_key=${API_KEY}`,
    'limit=24',
    'rating=g',
    consulta ? `q=${encodeURIComponent(consulta)}` : '',
  ].filter(Boolean).join('&');

  const respuesta = await fetch(`${BASE}/${ruta}?${qs}`);
  if (!respuesta.ok) throw new Error('No se pudieron cargar los stickers');

  const json = (await respuesta.json()) as { data: ItemGiphy[] };

  return json.data.map((item) => ({
    id: item.id,
    // fixed_height entrega el GIF animado con tamaño uniforme
    url: item.images.fixed_height.url,
    ancho: Number(item.images.fixed_height.width),
    alto: Number(item.images.fixed_height.height),
  }));
}

export class GiphyStickerRepositoryImpl implements StickerRepository {
  trending(): Promise<Sticker[]> {
    return pedir('trending');
  }

  buscar(consulta: string): Promise<Sticker[]> {
    return pedir('search', consulta);
  }
}