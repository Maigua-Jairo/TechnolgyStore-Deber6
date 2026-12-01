import {
  appwriteAccount,
  appwriteFunctions,
} from '../../src/data/appwrite/appwriteClient';
import { AppwriteAuthDataSource } from '../../src/data/appwrite/AppwriteAuthDataSource';

jest.mock('../../src/data/appwrite/appwriteClient', () => ({
  appwriteAccount: {
    get: jest.fn(),
    createSession: jest.fn(),
    deleteSession: jest.fn(),
  },
  appwriteFunctions: {
    createExecution: jest.fn(),
  },
  authBridgeFunctionId: 'auth-bridge-function-id',
}));

const mockAccount = jest.mocked(appwriteAccount);
const mockFunctions = jest.mocked(appwriteFunctions);

describe('AppwriteAuthDataSource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('intercambia el token de Supabase por una sesión Appwrite', async () => {
    mockAccount.get.mockRejectedValue({ code: 401 });
    mockFunctions.createExecution.mockResolvedValue({
      status: 'completed',
      responseStatusCode: 200,
      responseBody: JSON.stringify({ userId: 'supabase-user-id', secret: 'token-secret' }),
    } as Awaited<ReturnType<typeof appwriteFunctions.createExecution>>);

    await new AppwriteAuthDataSource().asegurarSesion(
      'supabase-access-token',
      'supabase-user-id',
    );

    expect(mockFunctions.createExecution).toHaveBeenCalledWith(
      expect.objectContaining({
        functionId: 'auth-bridge-function-id',
        method: 'POST',
        async: false,
        headers: expect.objectContaining({
          Authorization: 'Bearer supabase-access-token',
        }),
      }),
    );
    expect(mockAccount.createSession).toHaveBeenCalledWith({
      userId: 'supabase-user-id',
      secret: 'token-secret',
    });
  });

  it('no vuelve a crear sesión si Appwrite ya autentica al mismo usuario', async () => {
    mockAccount.get.mockResolvedValue({ $id: 'supabase-user-id' } as Awaited<
      ReturnType<typeof appwriteAccount.get>
    >);

    await new AppwriteAuthDataSource().asegurarSesion(
      'supabase-access-token',
      'supabase-user-id',
    );

    expect(mockFunctions.createExecution).not.toHaveBeenCalled();
    expect(mockAccount.createSession).not.toHaveBeenCalled();
  });

  it('rechaza respuestas del puente que identifiquen a otro usuario', async () => {
    mockAccount.get.mockRejectedValue({ code: 401 });
    mockFunctions.createExecution.mockResolvedValue({
      status: 'completed',
      responseStatusCode: 200,
      responseBody: JSON.stringify({ userId: 'other-user-id', secret: 'token-secret' }),
    } as Awaited<ReturnType<typeof appwriteFunctions.createExecution>>);

    await expect(
      new AppwriteAuthDataSource().asegurarSesion(
        'supabase-access-token',
        'supabase-user-id',
      ),
    ).rejects.toThrow('El usuario devuelto por Appwrite no coincide con Supabase.');
    expect(mockAccount.createSession).not.toHaveBeenCalled();
  });
});
