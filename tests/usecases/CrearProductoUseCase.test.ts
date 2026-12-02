import type { NuevoProducto } from '../../src/domain/entities/NuevoProducto';
import type { Product } from '../../src/domain/entities/Product';
import type { ProductRepository } from '../../src/domain/repositories/ProductRepository';
import { ProductoInvalidoError } from '../../src/domain/errors/DomainErrors';
import { CrearProductoUseCase } from '../../src/domain/usecases/catalog/CrearProductoUseCase';

const producto: Product = {
  id: 'product-1',
  nombre: 'Laptop',
  categoria: 'laptop',
  precio: 1200,
};

function crearRepositorio(): ProductRepository {
  return {
    obtenerProductos: jest.fn().mockResolvedValue([]),
    obtenerProductoPorId: jest.fn().mockResolvedValue(producto),
    obtenerProductosDelVendedor: jest.fn().mockResolvedValue([]),
    obtenerProductoDelVendedor: jest.fn().mockResolvedValue(producto),
    crear: jest.fn().mockResolvedValue(producto),
    actualizar: jest.fn().mockResolvedValue(producto),
  };
}

const datosValidos: NuevoProducto = {
  nombre: 'Laptop',
  categoria: 'laptop',
  precio: 1200,
  vendedorId: 'seller-1',
};

describe('CrearProductoUseCase', () => {
  it('rechaza un nombre vacío después de trim', async () => {
    const repositorio = crearRepositorio();
    const caso = new CrearProductoUseCase(repositorio);

    await expect(caso.ejecutar({ ...datosValidos, nombre: '   ' }))
      .rejects.toBeInstanceOf(ProductoInvalidoError);

    expect(repositorio.crear).not.toHaveBeenCalled();
  });

  it('rechaza un precio igual a cero', async () => {
    const repositorio = crearRepositorio();
    const caso = new CrearProductoUseCase(repositorio);

    await expect(caso.ejecutar({ ...datosValidos, precio: 0 }))
      .rejects.toBeInstanceOf(ProductoInvalidoError);

    expect(repositorio.crear).not.toHaveBeenCalled();
  });

  it('envía los datos válidos al repositorio con el nombre normalizado', async () => {
    const repositorio = crearRepositorio();
    const caso = new CrearProductoUseCase(repositorio);

    await expect(
      caso.ejecutar({ ...datosValidos, nombre: '  Laptop  ' }),
    ).resolves.toEqual(producto);

    expect(repositorio.crear).toHaveBeenCalledWith({
      ...datosValidos,
      nombre: 'Laptop',
    });
  });
});
