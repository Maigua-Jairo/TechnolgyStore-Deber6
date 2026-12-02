import type { NuevoProducto } from '../entities/NuevoProducto';
import type { Categoria, Product } from '../entities/Product';

export interface ProductRepository {
  obtenerProductos(categoria?: Categoria): Promise<Product[]>;
  obtenerProductoPorId(id: string): Promise<Product>;
  obtenerProductosDelVendedor(vendedorId: string): Promise<Product[]>;
  obtenerProductoDelVendedor(id: string, vendedorId: string): Promise<Product>;
  crear(datos: NuevoProducto): Promise<Product>;
  actualizar(id: string, datos: NuevoProducto): Promise<Product>;
}