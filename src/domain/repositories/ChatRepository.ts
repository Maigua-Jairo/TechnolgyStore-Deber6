import { ChatRoom } from '../entities/ChatRoom';
import { ContenidoMensaje, Message } from '../entities/Message';
import { ResumenSala } from '../entities/ResumenSala';
export interface ChatRepository {
  obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<ResumenSala[]>;
  obtenerMensajes(roomId: string): Promise<Message[]>;
  enviarMensaje(roomId: string, autorId: string, contenido: ContenidoMensaje): Promise<void>;
  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void;
}