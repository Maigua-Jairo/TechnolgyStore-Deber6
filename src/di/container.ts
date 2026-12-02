import { SupabaseAuthDataSource } from '../data/supabase/SupabaseAuthDataSource';
import { AppwriteAuthDataSource } from '../data/appwrite/AppwriteAuthDataSource';
import { AppwriteChatDataSource } from '../data/appwrite/AppWriteChatDataSource';
import {
  appwriteClient,
  appwriteFunctions,
  appwriteTablesDB,
} from '../data/appwrite/appwriteClient';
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

import { SupabaseMediaDataSource } from '../data/supabase/SupabaseMediaDataSource';
import { MediaRepositoryImpl } from '../data/repositories/MediaRepositoryImpl';
import { GiphyStickerRepositoryImpl } from '../data/giphy/GiphyStickerRepositoryImpl';
import { EnviarImagenUseCase } from '../domain/usecases/chat/EnviarImagenUseCase';
import { BuscarStickersUseCase } from '../domain/usecases/chat/BuscarStickersUseCase';

const mediaRepository = new MediaRepositoryImpl(new SupabaseMediaDataSource());
const stickerRepository = new GiphyStickerRepositoryImpl();

const authDataSource = new SupabaseAuthDataSource();
const appwriteAuthDataSource = new AppwriteAuthDataSource();
const chatDatabaseId = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;
const chatRoomsTableId = process.env.EXPO_PUBLIC_APPWRITE_CHAT_ROOMS_TABLE_ID;
const chatMessagesTableId = process.env.EXPO_PUBLIC_APPWRITE_CHAT_MESSAGES_TABLE_ID;
const chatGatewayFunctionId = process.env.EXPO_PUBLIC_APPWRITE_CHAT_FUNCTION_ID;

if (
  !chatDatabaseId ||
  !chatRoomsTableId ||
  !chatMessagesTableId ||
  !chatGatewayFunctionId
) {
  throw new Error('Falta configurar la base de datos o la Function del chat en Appwrite.');
}

const chatDataSource = new AppwriteChatDataSource(
  {
    databaseId: chatDatabaseId,
    roomsTableId: chatRoomsTableId,
    messagesTableId: chatMessagesTableId,
    gatewayFunctionId: chatGatewayFunctionId,
  },
  appwriteTablesDB,
  appwriteFunctions,
  appwriteClient,
  authDataSource,
);
const productDataSource = new SupabaseProductDataSource();

const authRepository = new AuthRepositoryImpl(authDataSource, appwriteAuthDataSource);
const chatRepository = new ChatRepositoryImpl(chatDataSource);
const productRepository = new ProductRepositoryImpl(productDataSource);

export const authRepo = authRepository;
export const loginUseCase = new LoginUseCase(authRepository);
export const getOrCreateRoomUseCase = new GetOrCreateRoomUseCase(chatRepository);
export const getMessagesUseCase = new GetMessagesUseCase(chatRepository);
export const getSellerRoomsUseCase = new GetSellerRoomsUseCase(chatRepository);
export const sendMessageUseCase = new SendMessageUseCase(chatRepository);
export const enviarImagenUseCase = new EnviarImagenUseCase(mediaRepository, sendMessageUseCase);
export const buscarStickersUseCase = new BuscarStickersUseCase(stickerRepository);
export const watchMessagesUseCase = new WatchMessageUseCase(chatRepository);
export const getProductUseCase = new GetProductUseCase(productRepository);
export const getProductsUseCase = new GetProductosUseCase(productRepository);