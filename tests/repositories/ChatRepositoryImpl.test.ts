import { ChatDataSource } from '../../src/data/contracts/ChatDataSource';
import { ChatRepositoryImpl } from '../../src/data/repositories/ChatRepositoryImpl';
import { ContenidoMensaje } from '../../src/domain/entities/Message';

describe('ChatRepositoryImpl', () => {
  it('guarda stickers e imágenes como mensajes multimedia', async () => {
    const insertarMensaje = jest.fn(async () => undefined);
    const datasource: ChatDataSource = {
      obtenerOCrearSala: jest.fn(),
      obtenerSalasDelVendedor: jest.fn(),
      obtenerMensajes: jest.fn(),
      insertarMensaje,
      suscribirse: jest.fn(),
    };
    const repositorio = new ChatRepositoryImpl(datasource);
    const contenidos: ContenidoMensaje[] = [
      { tipo: 'sticker', mediaUrl: 'https://media.example/sticker.gif' },
      { tipo: 'imagen', mediaUrl: 'https://storage.example/foto.png' },
    ];

    for (const contenido of contenidos) {
      await repositorio.enviarMensaje('sala-1', 'cliente-1', contenido);
    }

    expect(insertarMensaje).toHaveBeenNthCalledWith(1, 'sala-1', 'cliente-1', {
      tipo: 'sticker',
      texto: null,
      media_url: 'https://media.example/sticker.gif',
    });
    expect(insertarMensaje).toHaveBeenNthCalledWith(2, 'sala-1', 'cliente-1', {
      tipo: 'imagen',
      texto: null,
      media_url: 'https://storage.example/foto.png',
    });
  });
});
