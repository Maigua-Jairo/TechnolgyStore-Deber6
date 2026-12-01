import { useCallback, useEffect, useState } from 'react';
import { ResumenSala } from '../../domain/entities/ResumenSala';
import { getSellerRoomsUseCase } from '../../di/container';

export function useInbox(vendedorId: string) {
  const [salas, setSalas] = useState<ResumenSala[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setSalas(await getSellerRoomsUseCase.ejecutar(vendedorId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setCargando(false);
    }
  }, [vendedorId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { salas, cargando, error, reintentar: cargar };
}