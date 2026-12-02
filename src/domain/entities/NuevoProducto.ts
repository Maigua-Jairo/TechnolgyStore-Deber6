import type { Categoria } from './Product';

export interface NuevoProducto {
  nombre: string;
  categoria: Categoria;
  precio: number;
  imagenUrl?: string;
  vendedorId: string;
}
