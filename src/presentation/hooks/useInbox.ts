import { useCallback, useEffect, useState } from 'react';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { Product } from '../../domain/entities/Product';
import { getSellerRoomsUseCase, getProductsUseCase } from '../../di/container';

export function useInbox(vendedorId: string) {
  const [salas, setSalas] = useState<ChatRoom[]>([]);
  const [productos, setProductos] = useState<Map<string, Product>>(new Map());
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [numeroDeIntento, setNumeroDeIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    Promise.all([
        getSellerRoomsUseCase.ejecutar(vendedorId),
        getProductsUseCase.ejecutar(),
      ])
      .then(([salasCargadas, productosCargados]) => {
        if (!activo) return;
        setSalas(salasCargadas);
        setProductos(new Map(productosCargados.map((producto) => [producto.id, producto])));
      })
      .catch((e: unknown) => {
        if (activo) setError(e instanceof Error ? e.message : 'Error desconocido');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [vendedorId, numeroDeIntento]);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setNumeroDeIntento((intento) => intento + 1);
  }, []);

  return { salas, productos, cargando, error, reintentar };
}