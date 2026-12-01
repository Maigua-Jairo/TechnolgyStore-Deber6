import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(id: string): Promise<Product> {
    return this.productos.obtenerProductoPorId(id);
  }
}
