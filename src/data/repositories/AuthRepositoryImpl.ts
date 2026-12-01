import { AuthRepository } from '../../domain/repositories/AuthRepository';
import { Role, User } from '../../domain/entities/User';
import { SupabaseAuthDataSource, PerfilRemoto } from '../supabase/SupabaseAuthDataSource';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly datasource: SupabaseAuthDataSource) {}

  async iniciarSesion(rol: Role, email: string, password: string): Promise<User> {
    const perfil = await this.datasource.iniciarSesion(email, password);
    return this.aEntidad(perfil);
  }

  async cerrarSesion(): Promise<void> {
    await this.datasource.cerrarSesion();
  }

  async obtenerUsuarioActual(): Promise<User | null> {
    const perfil = await this.datasource.obtenerPerfilActual();
    return perfil ? this.aEntidad(perfil) : null;
  }

  private aEntidad(perfil: PerfilRemoto): User {
    return { id: perfil.id, nombre: perfil.nombre, role: perfil.role };
  }
}