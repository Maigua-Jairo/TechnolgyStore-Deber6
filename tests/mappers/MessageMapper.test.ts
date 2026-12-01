import { aMensaje } from '../../src/data/mappers/MessageMapper';
import type { MensajeRemoto } from '../../src/data/contracts/ChatDataSource';

const mensajeRemoto: MensajeRemoto = {
  id: 'mensaje-1',
  sala_id: 'sala-1',
  autor_id: 'cliente-1',
  tipo: 'texto',
  texto: 'Hola',
  media_url: null,
  creado_en: '2026-11-30T12:00:00.000Z',
};

describe('aMensaje', () => {
  it('mapea mensajes de texto', () => {
    expect(aMensaje(mensajeRemoto)).toMatchObject({
      id: 'mensaje-1',
      tipo: 'texto',
      texto: 'Hola',
    });
  });

  it('mapea imágenes y stickers mediante su URL', () => {
    expect(
      aMensaje({
        ...mensajeRemoto,
        tipo: 'sticker',
        texto: null,
        media_url: 'https://media.example/sticker.gif',
      }),
    ).toMatchObject({
      tipo: 'sticker',
      mediaUrl: 'https://media.example/sticker.gif',
    });
  });

  it('rechaza medios sin URL HTTPS', () => {
    expect(() =>
      aMensaje({
        ...mensajeRemoto,
        tipo: 'imagen',
        texto: null,
        media_url: null,
      }),
    ).toThrow('URL HTTPS válida');
  });
});