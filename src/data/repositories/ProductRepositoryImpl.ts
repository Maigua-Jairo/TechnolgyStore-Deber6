import { ProductRepository } from '../../domain/repositories/ProductRepository';
import type { NuevoProducto } from '../../domain/entities/NuevoProducto';
import type { Categoria, Product } from '../../domain/entities/Product';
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

  async obtenerProductosDelVendedor(vendedorId: string): Promise<Product[]> {
    const remotos = await this.datasource.obtenerProductosDelVendedor(vendedorId);
    return remotos.map(aProducto);
  }

  async obtenerProductoDelVendedor(id: string, vendedorId: string): Promise<Product> {
    return aProducto(await this.datasource.obtenerProductoDelVendedor(id, vendedorId));
  }

  async crear(datos: NuevoProducto): Promise<Product> {
    return aProducto(await this.datasource.insertar(datos));
  }

  async actualizar(id: string, datos: NuevoProducto): Promise<Product> {
    return aProducto(await this.datasource.actualizar(id, datos));
  }
}