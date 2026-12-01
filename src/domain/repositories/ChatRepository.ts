import { ChatRoom } from '../entities/ChatRoom';
import { Message } from '../entities/Message';

export interface ChatRepository {
  obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]>;
  obtenerMensajes(roomId: string): Promise<Message[]>;
  enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void>;
  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void;
}