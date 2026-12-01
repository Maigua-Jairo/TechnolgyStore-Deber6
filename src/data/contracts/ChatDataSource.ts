export interface SalaRemota {
  id: string;
  producto_id: string;
  cliente_id: string;
  vendedor_id: string;
  creada_en: string;
}

export interface MensajeRemoto {
  id: string;
  sala_id: string;
  autor_id: string;
  tipo: 'texto' | 'sticker' | 'imagen';
  texto: string | null;
  media_url: string | null;
  creado_en: string;
}

export type NuevoMensajeRemoto = Pick<MensajeRemoto, 'tipo' | 'texto' | 'media_url'>;

export interface ChatDataSource {
  obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<SalaRemota[]>;
  obtenerMensajes(salaId: string): Promise<MensajeRemoto[]>;
  insertarMensaje(salaId: string, autorId: string, payload: NuevoMensajeRemoto): Promise<void>;
  suscribirse(salaId: string, onNuevo: (mensaje: MensajeRemoto) => void): () => void;
}