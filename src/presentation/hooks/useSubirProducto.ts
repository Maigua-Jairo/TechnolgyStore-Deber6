import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NuevoProducto } from '../../domain/entities/NuevoProducto';
import type { Categoria } from '../../domain/entities/Product';
import type { ImagenLocal } from '../../domain/repositories/MediaRepository';
import {
  actualizarProductoUseCase,
  crearProductoUseCase,
  getProductoDelVendedorUseCase,
  subirImagenProductoUseCase,
} from '../../di/container';

export function useSubirProducto(vendedorId: string, productoId?: string) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('laptop');
  const [precio, setPrecio] = useState('');
  const [imagen, setImagen] = useState<ImagenLocal | null>(null);
  const [imagenUrlExistente, setImagenUrlExistente] = useState<string | undefined>();
  const [cargandoProducto, setCargandoProducto] = useState(Boolean(productoId));
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  useEffect(() => {
    if (!productoId || !vendedorId) return;

    let activo = true;
    getProductoDelVendedorUseCase
      .ejecutar(productoId, vendedorId)
      .then((producto) => {
        if (!activo) return;
        setNombre(producto.nombre);
        setCategoria(producto.categoria);
        setPrecio(String(producto.precio));
        setImagenUrlExistente(producto.imagenUrl);
      })
      .catch((cause: unknown) => {
        if (activo) {
          setErrorCarga(
            cause instanceof Error ? cause.message : 'No se pudo cargar el producto.',
          );
        }
      })
      .finally(() => {
        if (activo) setCargandoProducto(false);
      });

    return () => {
      activo = false;
    };
  }, [productoId, vendedorId]);

  async function elegirImagen() {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        Alert.alert('Permiso requerido', 'Activa el acceso a fotos para elegir una imagen.');
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (resultado.canceled) return;

      const asset = resultado.assets[0];
      if (!asset) {
        throw new Error('No se pudo leer la imagen seleccionada.');
      }

      setImagen({
        uri: asset.uri,
        mimeType: asset.mimeType ?? undefined,
        fileName: asset.fileName ?? undefined,
      });
    } catch (cause) {
      Alert.alert(
        'No se pudo elegir la imagen',
        cause instanceof Error ? cause.message : 'Intenta nuevamente.',
      );
    }
  }

  async function guardar() {
    if (guardando || cargandoProducto || errorCarga || exito) return;
    if (!vendedorId) {
      Alert.alert('Sesión no disponible', 'Inicia sesión como vendedor para publicar productos.');
      return;
    }

    setGuardando(true);
    try {
      let imagenUrl = imagenUrlExistente;
      if (imagen) {
        imagenUrl = await subirImagenProductoUseCase.ejecutar(
          `productos/${Date.now()}.jpg`,
          imagen,
        );
      }

      const datos: NuevoProducto = {
        nombre,
        categoria,
        precio: Number(precio),
        imagenUrl,
        vendedorId,
      };

      if (productoId) {
        await actualizarProductoUseCase.ejecutar(productoId, datos);
      } else {
        await crearProductoUseCase.ejecutar(datos);
      }

      setExito(true);
    } catch (cause) {
      Alert.alert(
        productoId ? 'No se pudo actualizar' : 'No se pudo publicar',
        cause instanceof Error ? cause.message : 'Intenta nuevamente.',
      );
    } finally {
      setGuardando(false);
    }
  }

  return {
    nombre,
    setNombre,
    categoria,
    setCategoria,
    precio,
    setPrecio,
    imagen,
    imagenUrlExistente,
    cargandoProducto,
    guardando,
    errorCarga,
    exito,
    elegirImagen,
    guardar,
  };
}
