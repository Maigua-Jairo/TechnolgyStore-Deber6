import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductosDelVendedorUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(vendedorId: string): Promise<Product[]> {
    return this.productos.obtenerProductosDelVendedor(vendedorId);
  }
}
