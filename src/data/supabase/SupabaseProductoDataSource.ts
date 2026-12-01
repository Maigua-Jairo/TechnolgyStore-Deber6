import { supabase } from './SupabaseClient';
import { Categoria } from '../../domain/entities/Product';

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
}