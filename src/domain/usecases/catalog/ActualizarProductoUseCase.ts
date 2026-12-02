import type { NuevoProducto } from '../../entities/NuevoProducto';
import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';
import { ProductoInvalidoError } from '../../errors/DomainErrors';

export class ActualizarProductoUseCase {
  constructor(private readonly productos: ProductRepository) {}

  async ejecutar(id: string, datos: NuevoProducto): Promise<Product> {
    if (!id.trim()) {
      throw new ProductoInvalidoError('No se indicó el producto que se actualizará.');
    }
    if (!datos.nombre.trim()) {
      throw new ProductoInvalidoError('El nombre del producto es obligatorio.');
    }
    if (!Number.isFinite(datos.precio) || datos.precio <= 0) {
      throw new ProductoInvalidoError('El precio debe ser mayor que cero.');
    }

    return this.productos.actualizar(id, { ...datos, nombre: datos.nombre.trim() });
  }
}
