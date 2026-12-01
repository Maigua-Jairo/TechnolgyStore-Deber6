import type { ChatRoom } from '../../domain/entities/ChatRoom';
import type { ResumenSala } from '../../domain/entities/ResumenSala';
import type { ResumenSalaRemota, SalaRemota } from '../contracts/ChatDataSource';

export function aSala(remota: SalaRemota): ChatRoom {
  return {
    id: remota.id,
    productId: remota.producto_id,
    clienteId: remota.cliente_id,
    vendedorId: remota.vendedor_id,
  };
}

export function aResumen(remoto: ResumenSalaRemota): ResumenSala {
  return {
    id: remoto.id,
    productoId: remoto.producto_id,
    productoNombre: remoto.nombre_producto,
    clienteNombre: remoto.nombre_cliente ?? 'Cliente',
    ultimoTexto: remoto.ultimo_texto ?? undefined,
    ultimoEn: remoto.ultimo_en ? new Date(remoto.ultimo_en) : undefined,
  };
}
