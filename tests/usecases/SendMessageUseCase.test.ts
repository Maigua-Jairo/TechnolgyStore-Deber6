import { SendMessageUseCase } from '../../src/domain/usecases/chat/SendMessageUseCase';
import { MensajeVacioError } from '../../src/domain/errors/DomainErrors';
import { FakeChatRepository } from '../fakes/FakeChatRepository';

describe('SendMessageUseCase', () => {
  it('rechaza un mensaje formado solo por espacios', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await expect(caso.ejecutar('sala-1', 'cliente-1', '   '))
      .rejects.toBeInstanceOf(MensajeVacioError);

    expect(repo.enviados).toHaveLength(0);
  });

  it('envía el mensaje sin espacios sobrantes', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await caso.ejecutar('sala-1', 'cliente-1', '  ¿Tiene garantía?  ');

    expect(repo.enviados).toEqual([
      { roomId: 'sala-1', autorId: 'cliente-1', texto: '¿Tiene garantía?' },
    ]);
  });
});