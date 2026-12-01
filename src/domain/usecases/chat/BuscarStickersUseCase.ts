import { StickerRepository, Sticker } from '../../repositories/StickerRepository';

export class BuscarStickersUseCase {
  constructor(private readonly stickers: StickerRepository) {}

  ejecutar(consulta: string): Promise<Sticker[]> {
    const limpia = consulta.trim();
    return limpia.length === 0
      ? this.stickers.trending()
      : this.stickers.buscar(limpia);
  }
}