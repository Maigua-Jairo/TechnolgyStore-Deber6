import { useCallback, useEffect, useState } from 'react';
import { Role, User } from '../../domain/entities/User';
import { loginUseCase, authRepo } from '../../di/container';

export function useAuth() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    async function cargarUsuario() {
      try {
        const usuarioActual = await authRepo.obtenerUsuarioActual();
        if (activo) setUsuario(usuarioActual);
      } catch (e) {
        if (activo) {
          setError(e instanceof Error ? e.message : 'Error desconocido');
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    void cargarUsuario();
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (rol: Role, email: string, password: string) => {
    setCargando(true);
    setError(null);
    try {
      const user = await loginUseCase.ejecutar(rol, email, password);
      setUsuario(user);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cerrarSesion = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      await authRepo.cerrarSesion();
      setUsuario(null);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : 'Error desconocido';
      setError(mensaje);
      throw e instanceof Error ? e : new Error(mensaje);
    } finally {
      setCargando(false);
    }
  }, []);

  return { usuario, cargando, error, iniciarSesion, cerrarSesion };
}