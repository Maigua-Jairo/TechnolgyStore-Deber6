import type { Categoria, Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductosUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(categoria?: Categoria): Promise<Product[]> {
    return this.productos.obtenerProductos(categoria);
  }
}