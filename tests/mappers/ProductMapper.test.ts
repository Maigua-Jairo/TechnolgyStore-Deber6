import { aProducto } from '../../src/data/mappers/ProductMapper';

describe('aProducto', () => {
  it('convierte el precio de texto a número', () => {
    const producto = aProducto({
      id: '1',
      nombre: 'Mouse',
      categoria: 'mouse',
      precio: '59.99',
      imagen_url: null,
    });

    expect(producto.precio).toBe(59.99);
  });

  it('convierte imagen_url nula en undefined', () => {
    const producto = aProducto({
      id: '1',
      nombre: 'Mouse',
      categoria: 'mouse',
      precio: 59.99,
      imagen_url: null,
    });

    expect(producto.imagenUrl).toBeUndefined();
  });
}); 