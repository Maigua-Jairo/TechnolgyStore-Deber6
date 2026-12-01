import { AuthApiError, AuthSessionMissingError } from '@supabase/supabase-js';
import { supabase } from '../../src/data/supabase/SupabaseClient';
import { SupabaseAuthDataSource } from '../../src/data/supabase/SupabaseAuthDataSource';

jest.mock('../../src/data/supabase/SupabaseClient', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
  },
}));

const mockGetUser = jest.mocked(supabase.auth.getUser);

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
});
