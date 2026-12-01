import { AuthApiError, AuthSessionMissingError } from '@supabase/supabase-js';
import { supabase } from '../../src/data/supabase/SupabaseClient';
import { SupabaseAuthDataSource } from '../../src/data/supabase/SupabaseAuthDataSource';

jest.mock('../../src/data/supabase/SupabaseClient', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
      getSession: jest.fn(),
    },
  },
}));

const mockGetUser = jest.mocked(supabase.auth.getUser);
const mockGetSession = jest.mocked(supabase.auth.getSession);

describe('SupabaseAuthDataSource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('trata la ausencia de sesión como usuario no autenticado', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: new AuthSessionMissingError(),
    });

    await expect(new SupabaseAuthDataSource().obtenerPerfilActual()).resolves.toBeNull();
  });

  it('propaga errores de autenticación distintos a la ausencia de sesión', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: new AuthApiError('Error de red', 500, undefined),
    });

    await expect(new SupabaseAuthDataSource().obtenerPerfilActual()).rejects.toThrow(
      'Supabase no pudo obtener la sesión actual: Error de red',
    );
  });

  it('recupera el token de acceso de la sesión activa', async () => {
    mockGetSession.mockResolvedValue({
      data: {
        session: {
          access_token: 'supabase-access-token',
          refresh_token: 'refresh-token',
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: 1700000000,
          user: {
            id: 'user-id',
            app_metadata: { provider: 'email', providers: ['email'] },
            user_metadata: {},
            aud: 'authenticated',
            created_at: '2026-01-01T00:00:00.000Z',
            email: 'user@example.com',
          },
        },
      },
      error: null,
    });

    await expect(
      new SupabaseAuthDataSource().obtenerTokenAccesoActual(),
    ).resolves.toBe('supabase-access-token');
  });

  it('falla explícitamente si no hay token de acceso', async () => {
    mockGetSession.mockResolvedValue({ data: { session: null }, error: null });

    await expect(
      new SupabaseAuthDataSource().obtenerTokenAccesoActual(),
    ).rejects.toThrow('Supabase no tiene una sesión activa para sincronizar con Appwrite.');
  });
});
