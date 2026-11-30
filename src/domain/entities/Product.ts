export type Categoria =
  | 'laptop'
  | 'smartphone'
  | 'tablet'
  | 'consola'
  | 'monitor'
  | 'teclado'
  | 'mouse'
  | 'audifonos'
  | 'almacenamiento'
  | 'accesorio';

export interface Product {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number;
  imagenUrl?: string;
}