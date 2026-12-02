import { MediaRepository } from '../../src/domain/repositories/MediaRepository';
import { EnviarImagenUseCase } from '../../src/domain/usecases/chat/EnviarImagenUseCase';
import { SendMessageUseCase } from '../../src/domain/usecases/chat/SendMessageUseCase';
import { FakeChatRepository } from '../fakes/FakeChatRepository';

describe('EnviarImagenUseCase', () => {
  it('sube la imagen y envía el mensaje con la URL obtenida', async () => {
    const imagen = {
      uri: 'file:///cache/foto.png',
      mimeType: 'image/png',
      fileName: 'foto.png',
    };
    const media: MediaRepository = {
      subirImagen: jest.fn().mockResolvedValue('https://storage.example/foto.png'),
    };
    const chat = new FakeChatRepository();
    const caso = new EnviarImagenUseCase(media, new SendMessageUseCase(chat));

    await caso.ejecutar('sala-1', 'cliente-1', imagen);

    expect(media.subirImagen).toHaveBeenCalledWith(
      expect.stringMatching(/^sala-1\/\d+\.jpg$/),
      imagen,
    );
    expect(chat.enviados).toEqual([
      {
        roomId: 'sala-1',
        autorId: 'cliente-1',
        contenido: {
          tipo: 'imagen',
          mediaUrl: 'https://storage.example/foto.png',
        },
      },
    ]);
  });
});
