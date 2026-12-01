import { useCallback, useEffect, useState } from 'react';
import { Categoria, Product } from '../../domain/entities/Product';
import { getProductsUseCase } from '../../di/container';

export function useCatalog() {
  const [productos, setProductos] = useState<Product[]>([]);
  const [categoria, setCategoria] = useState<Categoria | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [numeroDeIntento, setNumeroDeIntento] = useState(0);
  const obtenerProductos = useCallback(
    (cat?: Categoria) => getProductsUseCase.ejecutar(cat),
    [],
  );

  useEffect(() => {
    let activo = true;

    obtenerProductos(categoria)
      .then((resultado) => {
        if (activo) setProductos(resultado);
      })
      .catch((e: unknown) => {
        if (activo) {
          setError(e instanceof Error ? e.message : 'Error desconocido');
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [categoria, numeroDeIntento, obtenerProductos]);

  const seleccionarCategoria = useCallback((nuevaCategoria?: Categoria) => {
    if (nuevaCategoria === categoria) return;
    setCargando(true);
    setError(null);
    setCategoria(nuevaCategoria);
  }, [categoria]);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setNumeroDeIntento((intento) => intento + 1);
  }, []);

  return {
    productos,
    categoria,
    cargando,
    error,
    seleccionarCategoria,
    reintentar,
  };
}