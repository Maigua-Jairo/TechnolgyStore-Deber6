import { ChatRoom } from '../entities/ChatRoom';
import { Message } from '../entities/Message';

export interface ChatRepository {
  obtenerOCrearSala(productId: string, clienteId: string, vendedorId: string): Promise<ChatRoom>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]>;
  enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void>;
  // Devuelve una función para cancelar la suscripción
  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void;
}