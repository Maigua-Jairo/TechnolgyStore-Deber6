import { supabase } from './SupabaseClient';
import type { ChatDataSource, MensajeRemoto, SalaRemota } from '../contracts/ChatDataSource';

export class SupabaseChatDataSource implements ChatDataSource {
  async obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota> {
    const { data: existente } = await supabase
      .from('salas')
      .select('*')
      .eq('producto_id', productoId)
      .eq('cliente_id', clienteId)
      .maybeSingle();

    if (existente) return existente as SalaRemota;

    // El vendedor se obtiene del producto, no de la pantalla
    const { data: producto, error: errorProducto } = await supabase
      .from('productos')
      .select('vendedor_id')
      .eq('id', productoId)
      .single();

    if (errorProducto || !producto) throw new Error('Producto no encontrado');

    const { data, error } = await supabase
      .from('salas')
      .insert({
        producto_id: productoId,
        cliente_id: clienteId,
        vendedor_id: producto.vendedor_id,
      })
      .select()
      .single();

    if (error || !data) throw new Error('No se pudo crear la sala');
    return data as SalaRemota;
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<SalaRemota[]> {
    const { data, error } = await supabase
      .from('salas')
      .select('*')
      .eq('vendedor_id', vendedorId)
      .order('creada_en', { ascending: false });

    if (error) throw new Error('No se pudieron cargar las consultas');
    return (data ?? []) as SalaRemota[];
  }

  async obtenerMensajes(salaId: string): Promise<MensajeRemoto[]> {
    const { data, error } = await supabase
      .from('mensajes')
      .select('*')
      .eq('sala_id', salaId)
      .order('creado_en', { ascending: true });

    if (error) throw new Error('No se pudo cargar la conversación');
    return (data ?? []) as MensajeRemoto[];
  }

  async insertarMensaje(salaId: string, autorId: string, texto: string): Promise<void> {
    const { error } = await supabase
      .from('mensajes')
      .insert({ sala_id: salaId, autor_id: autorId, texto });

    if (error) throw new Error('No se pudo enviar el mensaje');
  }

  suscribirse(salaId: string, onNuevo: (m: MensajeRemoto) => void): () => void {
    const canal = supabase
      .channel(`sala:${salaId}`)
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