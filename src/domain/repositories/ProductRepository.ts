import { Categoria, Product } from '../entities/Product';

export interface ProductRepository {
  obtenerProductos(categoria?: Categoria): Promise<Product[]>;
  obtenerProductoPorId(id: string): Promise<Product>;
}