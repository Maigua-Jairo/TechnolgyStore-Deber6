import { NoAutorizadoError } from '../../errors/DomainErrors';
import { AuthRepository } from '../../repositories/AuthRepository';
import { Role, User } from '../../entities/User';

export class LoginUseCase {
  constructor(private readonly auth: AuthRepository) {}

  async ejecutar(rol: Role, email: string, password: string): Promise<User> {
    const usuario = await this.auth.iniciarSesion(rol, email, password);

    if (usuario.role !== rol) {
      await this.auth.cerrarSesion();
      throw new NoAutorizadoError();
    }

    return usuario;
  }
}