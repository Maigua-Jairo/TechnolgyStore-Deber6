export interface Sticker {
  id: string;
  url: string;
  ancho: number;
  alto: number;
}

export interface StickerRepository {
  trending(): Promise<Sticker[]>;
  buscar(consulta: string): Promise<Sticker[]>;
}