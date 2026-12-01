import { ChatRoom } from '../entities/ChatRoom';
import { ContenidoMensaje, Message } from '../entities/Message';

export interface ChatRepository {
  obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]>;
  obtenerMensajes(roomId: string): Promise<Message[]>;
  enviarMensaje(roomId: string, autorId: string, contenido: ContenidoMensaje): Promise<void>;
  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void;
}