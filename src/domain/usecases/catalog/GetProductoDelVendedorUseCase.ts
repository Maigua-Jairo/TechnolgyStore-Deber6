import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductoDelVendedorUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(id: string, vendedorId: string): Promise<Product> {
    return this.productos.obtenerProductoDelVendedor(id, vendedorId);
  }
}
