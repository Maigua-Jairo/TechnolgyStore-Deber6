import { SupabaseAuthDataSource } from '../data/supabase/SupabaseAuthDataSource';
import { SupabaseChatDataSource } from '../data/supabase/SupabaseChatDataSource';
import { SupabaseProductDataSource } from '../data/supabase/SupabaseProductoDataSource';
import { AuthRepositoryImpl } from '../data/repositories/AuthRepositoryImpl';
import { ChatRepositoryImpl } from '../data/repositories/ChatRepositoryImpl';
import { ProductRepositoryImpl } from '../data/repositories/ProductRepositoryImpl';
import { LoginUseCase } from '../domain/usecases/auth/LoginUseCase';
import { GetProductUseCase } from '../domain/usecases/catalog/GetProductUseCase';
import { GetProductosUseCase } from '../domain/usecases/catalog/GetProductosUseCase';
import { GetMessagesUseCase } from '../domain/usecases/chat/GetMessagesUseCase';
import { GetOrCreateRoomUseCase } from '../domain/usecases/chat/GetOrCreateRoomUseCase';
import { GetSellerRoomsUseCase } from '../domain/usecases/chat/GetSellerRoomsUseCase';
import { SendMessageUseCase } from '../domain/usecases/chat/SendMessageUseCase';
import { WatchMessageUseCase } from '../domain/usecases/chat/WatchMessageUseCase';

const authDataSource = new SupabaseAuthDataSource();
const chatDataSource = new SupabaseChatDataSource();
const productDataSource = new SupabaseProductDataSource();

const authRepository = new AuthRepositoryImpl(authDataSource);
const chatRepository = new ChatRepositoryImpl(chatDataSource);
const productRepository = new ProductRepositoryImpl(productDataSource);

export const authRepo = authRepository;
export const loginUseCase = new LoginUseCase(authRepository);
export const getOrCreateRoomUseCase = new GetOrCreateRoomUseCase(chatRepository);
export const getMessagesUseCase = new GetMessagesUseCase(chatRepository);
export const getSellerRoomsUseCase = new GetSellerRoomsUseCase(chatRepository);
export const sendMessageUseCase = new SendMessageUseCase(chatRepository);
export const watchMessagesUseCase = new WatchMessageUseCase(chatRepository);
export const getProductUseCase = new GetProductUseCase(productRepository);
export const getProductsUseCase = new GetProductosUseCase(productRepository);