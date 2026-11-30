import { Role, User } from '../entities/User';

export interface AuthRepository {
  iniciarSesion(rol: Role, email: string, password: string): Promise<User>;
  cerrarSesion(): Promise<void>;
  obtenerUsuarioActual(): Promise<User | null>;
}