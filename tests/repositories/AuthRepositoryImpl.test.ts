import type { AppwriteAuthDataSource } from '../../src/data/appwrite/AppwriteAuthDataSource';
import { AuthRepositoryImpl } from '../../src/data/repositories/AuthRepositoryImpl';
import { SupabaseAuthDataSource } from '../../src/data/supabase/SupabaseAuthDataSource';

jest.mock('../../src/data/supabase/SupabaseClient', () => ({
  supabase: {
    auth: {},
  },
}));

jest.mock('../../src/data/appwrite/appwriteClient', () => ({
  appwriteAccount: {},
  appwriteFunctions: {},
  authBridgeFunctionId: 'auth-bridge-function-id',
}));

describe('AuthRepositoryImpl', () => {
  let supabaseAuth: SupabaseAuthDataSource;
  let appwriteAuth: Pick<AppwriteAuthDataSource, 'asegurarSesion' | 'cerrarSesion'>;
  let repository: AuthRepositoryImpl;

  beforeEach(() => {
    supabaseAuth = new SupabaseAuthDataSource();
    appwriteAuth = {
      asegurarSesion: jest.fn(),
      cerrarSesion: jest.fn(),
    };
    repository = new AuthRepositoryImpl(supabaseAuth, appwriteAuth);

    jest.spyOn(supabaseAuth, 'iniciarSesion').mockResolvedValue({
      id: 'user-id',
      nombre: 'Test User',
      role: 'client',
      email: 'user@example.com',
    });
    jest
      .spyOn(supabaseAuth, 'obtenerTokenAccesoActual')
      .mockResolvedValue('supabase-access-token');
    jest.spyOn(supabaseAuth, 'obtenerPerfilActual').mockResolvedValue({
      id: 'user-id',
      nombre: 'Test User',
      role: 'client',
      email: 'user@example.com',
    });
    jest.spyOn(supabaseAuth, 'cerrarSesion').mockResolvedValue();
  });

  it('sincroniza la sesión Appwrite al iniciar sesión', async () => {
    await expect(
      repository.iniciarSesion('client', 'user@example.com', 'password'),
    ).resolves.toMatchObject({ id: 'user-id', role: 'client' });

    expect(appwriteAuth.asegurarSesion).toHaveBeenCalledWith(
      'supabase-access-token',
      'user-id',
    );
  });

  it('sincroniza la sesión Appwrite al restaurar la sesión Supabase', async () => {
    await expect(repository.obtenerUsuarioActual()).resolves.toMatchObject({
      id: 'user-id',
      role: 'client',
    });

    expect(appwriteAuth.asegurarSesion).toHaveBeenCalledWith(
      'supabase-access-token',
      'user-id',
    );
  });

  it('intenta cerrar ambas sesiones', async () => {
    await repository.cerrarSesion();

    expect(appwriteAuth.cerrarSesion).toHaveBeenCalledTimes(1);
    expect(supabaseAuth.cerrarSesion).toHaveBeenCalledTimes(1);
  });
});
