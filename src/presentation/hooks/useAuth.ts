import { useCallback, useEffect, useState } from 'react';
import { Role, User } from '../../domain/entities/User';
import { loginUseCase, authRepo } from '../../di/container';

export function useAuth() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authRepo.obtenerUsuarioActual()
      .then(setUsuario)
      .finally(() => setCargando(false));
  }, []);

  const iniciarSesion = useCallback(async (rol: Role, email: string, password: string) => {
    setCargando(true);
    setError(null);
    try {
      const user = await loginUseCase.ejecutar(rol, email, password);
      setUsuario(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setCargando(false);
    }
  }, []);

  return { usuario, cargando, error, iniciarSesion };
}