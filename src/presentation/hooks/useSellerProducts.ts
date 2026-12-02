import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Product } from '../../domain/entities/Product';
import { getProductosDelVendedorUseCase } from '../../di/container';

export function useSellerProducts(vendedorId: string) {
  const [productos, setProductos] = useState<Product[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const solicitudActual = useRef(0);

  const cargar = useCallback((mostrarCarga = false) => {
    const solicitud = ++solicitudActual.current;
    if (mostrarCarga) {
      setCargando(true);
      setError(null);
    }

    if (!vendedorId) {
      return () => {
        if (solicitudActual.current === solicitud) solicitudActual.current += 1;
      };
    }

    getProductosDelVendedorUseCase.ejecutar(vendedorId)
      .then((resultado) => {
        if (solicitudActual.current === solicitud) {
          setProductos(resultado);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (solicitudActual.current === solicitud) {
          setError(cause instanceof Error ? cause.message : 'No se pudieron cargar tus productos.');
        }
      })
      .finally(() => {
        if (solicitudActual.current === solicitud) setCargando(false);
      });

    return () => {
      if (solicitudActual.current === solicitud) solicitudActual.current += 1;
    };
  }, [vendedorId]);

  useFocusEffect(useCallback(() => cargar(), [cargar]));

  const reintentar = useCallback(() => cargar(true), [cargar]);

  return { productos, cargando, error, reintentar };
}
