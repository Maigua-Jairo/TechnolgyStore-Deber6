import { useEffect, useState } from 'react';
import { Sticker } from '../../domain/repositories/StickerRepository';
import { buscarStickersUseCase } from '../../di/container';

export function useStickers() {
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [consulta, setConsulta] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    // Debounce: espera 400 ms de pausa antes de consultar
    const timer = setTimeout(() => {
      setCargando(true);
      setError(null);

      buscarStickersUseCase
        .ejecutar(consulta)
        .then((resultado) => activo && setStickers(resultado))
        .catch((e) => activo && setError(e instanceof Error ? e.message : 'Error'))
        .finally(() => activo && setCargando(false));
    }, 400);

    return () => {
      activo = false;
      clearTimeout(timer);
    };
  }, [consulta]);

  return { stickers, consulta, setConsulta, cargando, error };
}