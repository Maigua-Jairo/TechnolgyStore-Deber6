import { supabase } from './SupabaseClient';
import type {
  ChatDataSource,
  MensajeRemoto,
  NuevoMensajeRemoto,
  ResumenSalaRemota,
  SalaRemota,
} from '../contracts/ChatDataSource';

let siguienteSuscripcion = 0;

function errorDeSupabase(
  operacion: string,
  tabla: string,
  error: { code: string; message: string },
): Error {
  const ayuda = error.code === '42501'
    ? ` Revisa las políticas RLS de la tabla public.${tabla}.`
    : '';

  return new Error(`${operacion} [${error.code}]: ${error.message}.${ayuda}`);
}

export class SupabaseChatDataSource implements ChatDataSource {
  async obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota> {
    const { data: existente, error: errorBusqueda } = await supabase
      .from('salas')
      .select('*')
      .eq('producto_id', productoId)
      .eq('cliente_id', clienteId)
      .maybeSingle();

    if (errorBusqueda) {
      throw errorDeSupabase('No se pudo consultar la sala existente', 'salas', errorBusqueda);
    }

    if (existente) return existente as SalaRemota;

    const { data: producto, error: errorProducto } = await supabase
      .from('productos')
      .select('vendedor_id')
      .eq('id', productoId)
      .single();

    if (errorProducto) {
      throw errorDeSupabase('No se pudo obtener el vendedor del producto', 'productos', errorProducto);
    }
    if (!producto) throw new Error('No se encontró el producto solicitado.');

    const { data, error } = await supabase
      .from('salas')
      .insert({
        producto_id: productoId,
        cliente_id: clienteId,
        vendedor_id: producto.vendedor_id,
      })
      .select()
      .single();

    if (error) {
      throw errorDeSupabase('No se pudo crear la sala', 'salas', error);
    }
    if (!data) {
      throw new Error('Supabase no devolvió la sala creada.');
    }

    return data as SalaRemota;
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ResumenSalaRemota[]> {
    const { data, error } = await supabase
      .from('resumen_salas')
      .select('id, producto_id, nombre_producto, nombre_cliente, ultimo_texto, ultimo_en')
      .eq('vendedor_id', vendedorId)
      .order('ultimo_en', { ascending: false, nullsFirst: false });

    if (error) {
      throw errorDeSupabase('No se pudieron cargar las consultas', 'resumen_salas', error);
    }

    return (data ?? []) as ResumenSalaRemota[];
  }

  async obtenerMensajes(salaId: string): Promise<MensajeRemoto[]> {
    const { data, error } = await supabase
      .from('mensajes')
      .select('*')
      .eq('sala_id', salaId)
      .order('creado_en', { ascending: true });

    if (error) {
      throw errorDeSupabase('No se pudo cargar la conversación', 'mensajes', error);
    }
    return (data ?? []) as MensajeRemoto[];
  }

  async insertarMensaje(
    salaId: string,
    autorId: string,
    payload: NuevoMensajeRemoto,
  ): Promise<void> {
    const { error } = await supabase
      .from('mensajes')
      .insert({ sala_id: salaId, autor_id: autorId, ...payload });

    if (error) {
      throw new Error(`No se pudo enviar el mensaje [${error.code}]: ${error.message}`);
    }
  }

  suscribirse(salaId: string, onNuevo: (m: MensajeRemoto) => void): () => void {
    const topic = `sala:${salaId}:${Date.now()}-${++siguienteSuscripcion}`;
    const canal = supabase
      .channel(topic)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `sala_id=eq.${salaId}`,
        },
        (payload) => onNuevo(payload.new as MensajeRemoto),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }
}