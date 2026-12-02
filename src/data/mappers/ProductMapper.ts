import { Product } from '../../domain/entities/Product';
import type { NuevoProducto } from '../../domain/entities/NuevoProducto';
import type { ProductoRemoto } from '../supabase/SupabaseProductoDataSource';

export function aProducto(remoto: ProductoRemoto): Product {
  return {
    id: remoto.id,
    nombre: remoto.nombre,
    categoria: remoto.categoria,
    precio: Number(remoto.precio),
    imagenUrl: remoto.imagen_url ?? undefined,
  };
}

export function aProductoRemoto(
  datos: NuevoProducto,
): Omit<ProductoRemoto, 'id'> & { vendedor_id: string } {
  return {
    nombre: datos.nombre,
    categoria: datos.categoria,
    precio: datos.precio,
    imagen_url: datos.imagenUrl ?? null,
    vendedor_id: datos.vendedorId,
  };
}