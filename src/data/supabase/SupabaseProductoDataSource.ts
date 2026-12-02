import { supabase } from './SupabaseClient';
import type { NuevoProducto } from '../../domain/entities/NuevoProducto';
import type { Categoria } from '../../domain/entities/Product';
import { aProductoRemoto } from '../mappers/ProductMapper';

export interface ProductoRemoto {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number | string;
  imagen_url: string | null;
}

export class SupabaseProductDataSource {
  async obtenerProductos(categoria?: Categoria): Promise<ProductoRemoto[]> {
    let consulta = supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .order('nombre');

    if (categoria) {
      consulta = consulta.eq('categoria', categoria);
    }

    const { data, error } = await consulta;
    if (error) {
      throw new Error('No se pudo cargar el catálogo');
    }

    return (data ?? []) as ProductoRemoto[];
  }

  async obtenerProductoPorId(id: string): Promise<ProductoRemoto> {
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new Error('No se encontró el producto solicitado');
    }

    return data as ProductoRemoto;
  }

  async obtenerProductosDelVendedor(vendedorId: string): Promise<ProductoRemoto[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .eq('vendedor_id', vendedorId)
      .order('nombre');

    if (error) {
      throw new Error(`No se pudieron cargar tus productos: ${error.message}`);
    }

    return (data ?? []) as ProductoRemoto[];
  }

  async obtenerProductoDelVendedor(
    id: string,
    vendedorId: string,
  ): Promise<ProductoRemoto> {
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .eq('id', id)
      .eq('vendedor_id', vendedorId)
      .single();

    if (error || !data) {
      throw new Error('No se encontró el producto entre los productos de este vendedor.');
    }

    return data as ProductoRemoto;
  }

  async insertar(datos: NuevoProducto): Promise<ProductoRemoto> {
    const { data, error } = await supabase
      .from('productos')
      .insert(aProductoRemoto(datos))
      .select('id, nombre, categoria, precio, imagen_url')
      .single();

    if (error || !data) {
      throw new Error(`No se pudo crear el producto: ${error?.message ?? 'respuesta vacía'}`);
    }

    return data as ProductoRemoto;
  }

  async actualizar(id: string, datos: NuevoProducto): Promise<ProductoRemoto> {
    const { nombre, categoria, precio, imagen_url } = aProductoRemoto(datos);
    const { data, error } = await supabase
      .from('productos')
      .update({ nombre, categoria, precio, imagen_url })
      .eq('id', id)
      .eq('vendedor_id', datos.vendedorId)
      .select('id, nombre, categoria, precio, imagen_url')
      .single();

    if (error || !data) {
      throw new Error(`No se pudo actualizar el producto: ${error?.message ?? 'respuesta vacía'}`);
    }

    return data as ProductoRemoto;
  }
}