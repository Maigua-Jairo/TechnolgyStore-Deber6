import { Product } from '../../domain/entities/Product';
import { ProductoRemoto } from '../supabase/SupabaseProductoDataSource';

export function aProducto(remoto: ProductoRemoto): Product {
  return {
    id: remoto.id,
    nombre: remoto.nombre,
    categoria: remoto.categoria,
    precio: Number(remoto.precio),
    imagenUrl: remoto.imagen_url ?? undefined,
  };
}