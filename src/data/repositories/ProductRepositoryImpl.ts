import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { Categoria, Product } from '../../domain/entities/Product';
import { SupabaseProductDataSource } from '../supabase/SupabaseProductoDataSource';
import { aProducto } from '../mappers/ProductMapper';

export class ProductRepositoryImpl implements ProductRepository {
  constructor(private readonly datasource: SupabaseProductDataSource) {}

  async obtenerProductos(categoria?: Categoria): Promise<Product[]> {
    const remotos = await this.datasource.obtenerProductos(categoria);
    return remotos.map(aProducto);
  }

  async obtenerProductoPorId(id: string): Promise<Product> {
    return aProducto(await this.datasource.obtenerProductoPorId(id));
  }
}