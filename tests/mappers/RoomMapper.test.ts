import { aResumen } from '../../src/data/mappers/RoomMapper';
import type { ResumenSalaRemota } from '../../src/data/contracts/ChatDataSource';

const resumenRemoto: ResumenSalaRemota = {
  id: 'sala-1',
  producto_id: 'producto-1',
  nombre_producto: 'Laptop',
  nombre_cliente: null,
  ultimo_texto: null,
  ultimo_en: null,
};

describe('aResumen', () => {
  it('mapea campos remotos y valores opcionales', () => {
    expect(aResumen(resumenRemoto)).toEqual({
      id: 'sala-1',
      productoId: 'producto-1',
      productoNombre: 'Laptop',
      clienteNombre: 'Cliente',
      ultimoTexto: undefined,
      ultimoEn: undefined,
    });
  });

  it('convierte la fecha del último mensaje en Date', () => {
    expect(
      aResumen({
        ...resumenRemoto,
        nombre_cliente: 'Ana',
        ultimo_texto: '¿Está disponible?',
        ultimo_en: '2026-12-01T10:00:00.000Z',
      }),
    ).toEqual({
      id: 'sala-1',
      productoId: 'producto-1',
      productoNombre: 'Laptop',
      clienteNombre: 'Ana',
      ultimoTexto: '¿Está disponible?',
      ultimoEn: new Date('2026-12-01T10:00:00.000Z'),
    });
  });
});
