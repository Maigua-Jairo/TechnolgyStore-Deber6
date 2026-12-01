import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { Role, User } from '../../domain/entities/User';
import type { AppwriteAuthDataSource } from '../appwrite/AppwriteAuthDataSource';
import type { PerfilRemoto, SupabaseAuthDataSource } from '../supabase/SupabaseAuthDataSource';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private readonly datasource: SupabaseAuthDataSource,
    private readonly appwriteAuth: Pick<
      AppwriteAuthDataSource,
      'asegurarSesion' | 'cerrarSesion'
    >,
  ) {}

  async iniciarSesion(_rol: Role, email: string, password: string): Promise<User> {
    const perfil = await this.datasource.iniciarSesion(email, password);
    try {
      const accessToken = await this.datasource.obtenerTokenAccesoActual();
      await this.appwriteAuth.asegurarSesion(accessToken, perfil.id);
    } catch (error) {
      try {
        await this.datasource.cerrarSesion();
      } catch (logoutError) {
        const cause = error instanceof Error ? error.message : 'Error desconocido.';
        const cleanup = logoutError instanceof Error ? logoutError.message : 'Error desconocido.';
        throw new Error(
          `No se pudo establecer la sesión de Appwrite (${cause}) y tampoco cerrar Supabase (${cleanup}).`,
        );
      }

      throw error;
    }

    return this.aEntidad(perfil);
  }

  async cerrarSesion(): Promise<void> {
    let appwriteError: unknown;
    try {
      await this.appwriteAuth.cerrarSesion();
    } catch (error) {
      appwriteError = error;
    }

    try {
      await this.datasource.cerrarSesion();
    } catch (supabaseError) {
      if (appwriteError) {
        const appwriteMessage =
          appwriteError instanceof Error ? appwriteError.message : 'Error desconocido.';
        const supabaseMessage =
          supabaseError instanceof Error ? supabaseError.message : 'Error desconocido.';
        throw new Error(`${appwriteMessage} Además, ${supabaseMessage}`);
      }
      throw supabaseError;
    }

    if (appwriteError) throw appwriteError;
  }

  async obtenerUsuarioActual(): Promise<User | null> {
    const perfil = await this.datasource.obtenerPerfilActual();
    if (!perfil) return null;

    const accessToken = await this.datasource.obtenerTokenAccesoActual();
    await this.appwriteAuth.asegurarSesion(accessToken, perfil.id);
    return this.aEntidad(perfil);
  }

  private aEntidad(perfil: PerfilRemoto): User {
    return {
      id: perfil.id,
      nombre: perfil.nombre,
      role: perfil.role,
      email: perfil.email,
    };
  }
}