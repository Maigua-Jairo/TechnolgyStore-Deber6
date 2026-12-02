import type { NuevoProducto } from '../../entities/NuevoProducto';
import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';
import { ProductoInvalidoError } from '../../errors/DomainErrors';

export class CrearProductoUseCase {
  constructor(private readonly productos: ProductRepository) {}

  async ejecutar(datos: NuevoProducto): Promise<Product> {
    this.validar(datos);
    return this.productos.crear({ ...datos, nombre: datos.nombre.trim() });
  }

  private validar(datos: NuevoProducto): void {
    if (!datos.nombre.trim()) {
      throw new ProductoInvalidoError('El nombre del producto es obligatorio.');
    }
    if (!Number.isFinite(datos.precio) || datos.precio <= 0) {
      throw new ProductoInvalidoError('El precio debe ser mayor que cero.');
    }
  }
}
