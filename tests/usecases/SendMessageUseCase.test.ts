import { SendMessageUseCase } from '../../src/domain/usecases/chat/SendMessageUseCase';
import {
  MediaInvalidaError,
  MensajeVacioError,
} from '../../src/domain/errors/DomainErrors';
import { FakeChatRepository } from '../fakes/FakeChatRepository';

describe('SendMessageUseCase', () => {
  it('rechaza un mensaje formado solo por espacios', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await expect(caso.ejecutar('sala-1', 'cliente-1', { tipo: 'texto', texto: '   ' }))
      .rejects.toBeInstanceOf(MensajeVacioError);

    expect(repo.enviados).toHaveLength(0);
  });

  it('envía el mensaje sin espacios sobrantes', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await caso.ejecutar('sala-1', 'cliente-1', {
      tipo: 'texto',
      texto: '  ¿Tiene garantía?  ',
    });

    expect(repo.enviados).toEqual([
      {
        roomId: 'sala-1',
        autorId: 'cliente-1',
        contenido: { tipo: 'texto', texto: '¿Tiene garantía?' },
      },
    ]);
  });

  it('envía stickers e imágenes con URLs HTTPS', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await caso.ejecutar('sala-1', 'cliente-1', {
      tipo: 'sticker',
      mediaUrl: 'https://media.example/sticker.gif',
    });
    await caso.ejecutar('sala-1', 'cliente-1', {
      tipo: 'imagen',
      mediaUrl: 'https://storage.example/image.png',
    });

    expect(repo.enviados.map(({ contenido }) => contenido)).toEqual([
      { tipo: 'sticker', mediaUrl: 'https://media.example/sticker.gif' },
      { tipo: 'imagen', mediaUrl: 'https://storage.example/image.png' },
    ]);
  });

  it('rechaza medios con URLs que no sean HTTPS', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await expect(
      caso.ejecutar('sala-1', 'cliente-1', {
        tipo: 'imagen',
        mediaUrl: 'http://storage.example/image.png',
      }),
    ).rejects.toBeInstanceOf(MediaInvalidaError);

    expect(repo.enviados).toHaveLength(0);
  });

  it('rechaza URLs HTTPS malformadas', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await expect(
      caso.ejecutar('sala-1', 'cliente-1', {
        tipo: 'sticker',
        mediaUrl: 'https://',
      }),
    ).rejects.toBeInstanceOf(MediaInvalidaError);

    expect(repo.enviados).toHaveLength(0);
  });
});