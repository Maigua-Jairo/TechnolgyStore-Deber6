import {
  Account,
  AppwriteException,
  Client,
  ID,
  Permission,
  Query,
  Role,
  TablesDB,
} from 'node-appwrite';
import { createClient } from '@supabase/supabase-js';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function bearerToken(authorization) {
  if (typeof authorization !== 'string') return null;
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

function configFromEnvironment(headers) {
  const config = {
    endpoint: process.env.APPWRITE_ENDPOINT,
    projectId: process.env.APPWRITE_FUNCTION_PROJECT_ID,
    functionKey: headers['x-appwrite-key'],
    databaseId: process.env.APPWRITE_CHAT_DATABASE_ID,
    roomsTableId: process.env.APPWRITE_CHAT_ROOMS_TABLE_ID,
    messagesTableId: process.env.APPWRITE_CHAT_MESSAGES_TABLE_ID,
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  };

  if (Object.values(config).some((value) => typeof value !== 'string' || value.length === 0)) {
    throw new Error('Falta configuración requerida para el gateway de chat.');
  }
  return config;
}

function createSupabaseClient(url, anonKey, accessToken) {
  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  });
}

export async function authenticate(req, config) {
  const accessToken = bearerToken(req.headers.authorization);
  const appwriteUserJwt = req.headers['x-appwrite-user-jwt'];
  if (!accessToken) {
    throw new HttpError(401, 'Se requiere una sesión válida de Supabase.');
  }
  if (typeof appwriteUserJwt !== 'string' || appwriteUserJwt.length === 0) {
    throw new HttpError(401, 'Se requiere una sesión válida de Appwrite.');
  }

  const userClient = new Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setJWT(appwriteUserJwt);
  let appwriteUser;
  try {
    appwriteUser = await new Account(userClient).get();
  } catch (cause) {
    if (cause instanceof AppwriteException && cause.code === 401) {
      throw new HttpError(401, 'La sesión de Appwrite no es válida o expiró.');
    }
    throw cause;
  }

  const supabase = createSupabaseClient(
    config.supabaseUrl,
    config.supabaseAnonKey,
    accessToken,
  );
  const { data, error: authError } = await supabase.auth.getUser(accessToken);

  if (authError || !data.user) {
    throw new HttpError(401, 'La sesión de Supabase no es válida.');
  }
  if (data.user.id !== appwriteUser.$id) {
    throw new HttpError(403, 'Las sesiones de Supabase y Appwrite no coinciden.');
  }

  const client = new Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setKey(config.functionKey);

  return {
    userId: data.user.id,
    supabase,
    tables: new TablesDB(client),
  };
}

async function getClientProfile(supabase, userId) {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombre, role')
    .eq('id', userId)
    .single();

  if (error || !data) {
    throw new HttpError(403, 'No se pudo validar el perfil del cliente.');
  }
  if (data.id !== userId || data.role !== 'client' || typeof data.nombre !== 'string') {
    throw new HttpError(403, 'Solo un cliente puede iniciar una conversación.');
  }
  return data;
}

async function getProduct(supabase, productId) {
  const { data, error } = await supabase
    .from('productos')
    .select('id, nombre, vendedor_id')
    .eq('id', productId)
    .single();

  if (error || !data) {
    throw new HttpError(404, 'No se encontró el producto solicitado.');
  }
  if (
    typeof data.id !== 'string' ||
    typeof data.nombre !== 'string' ||
    typeof data.vendedor_id !== 'string'
  ) {
    throw new HttpError(500, 'El producto no tiene los datos requeridos para el chat.');
  }
  return data;
}

async function findRoom(tables, config, productId, clientId) {
  const result = await tables.listRows({
    databaseId: config.databaseId,
    tableId: config.roomsTableId,
    queries: [
      Query.equal('producto_id', productId),
      Query.equal('cliente_id', clientId),
      Query.limit(1),
    ],
  });
  return result.rows[0] ?? null;
}

async function getOrCreateRoom(body, userId, supabase, tables, config) {
  if (body.clienteId !== userId || typeof body.productoId !== 'string') {
    throw new HttpError(403, 'No tienes permiso para crear esta sala.');
  }

  const [profile, product] = await Promise.all([
    getClientProfile(supabase, userId),
    getProduct(supabase, body.productoId),
  ]);
  if (product.vendedor_id === userId) {
    throw new HttpError(400, 'No puedes iniciar una conversación con tu propio producto.');
  }

  const existingRoom = await findRoom(tables, config, product.id, userId);
  if (existingRoom) {
    if (existingRoom.vendedor_id !== product.vendedor_id) {
      throw new HttpError(409, 'La sala existente ya no coincide con el vendedor del producto.');
    }
    return existingRoom;
  }

  const createdAt = new Date().toISOString();
  const data = {
    producto_id: product.id,
    cliente_id: userId,
    vendedor_id: product.vendedor_id,
    nombre_producto: product.nombre,
    nombre_cliente: profile.nombre,
    ultimo_texto: null,
    ultimo_en: null,
    creada_en: createdAt,
  };
  const permissions = [
    Permission.read(Role.user(userId)),
    Permission.read(Role.user(product.vendedor_id)),
  ];

  try {
    return await tables.createRow({
      databaseId: config.databaseId,
      tableId: config.roomsTableId,
      rowId: ID.unique(),
      data,
      permissions,
    });
  } catch (cause) {
    if (!(cause instanceof AppwriteException) || cause.code !== 409) throw cause;

    const concurrentRoom = await findRoom(tables, config, product.id, userId);
    if (!concurrentRoom || concurrentRoom.vendedor_id !== product.vendedor_id) {
      throw cause;
    }
    return concurrentRoom;
  }
}

function validateMessagePayload(body, userId) {
  if (
    typeof body.salaId !== 'string' ||
    body.autorId !== userId ||
    !isRecord(body.payload)
  ) {
    throw new HttpError(400, 'Los datos del mensaje no son válidos.');
  }

  const { tipo, texto, media_url: mediaUrl } = body.payload;
  if (tipo === 'texto' && typeof texto === 'string' && texto.trim().length > 0) {
    return { salaId: body.salaId, tipo, texto, mediaUrl: null };
  }
  if (
    (tipo === 'sticker' || tipo === 'imagen') &&
    typeof mediaUrl === 'string' &&
    mediaUrl.length > 0
  ) {
    return { salaId: body.salaId, tipo, texto: null, mediaUrl };
  }
  throw new HttpError(400, 'El contenido del mensaje no es válido.');
}

async function getRoom(tables, config, roomId) {
  try {
    return await tables.getRow({
      databaseId: config.databaseId,
      tableId: config.roomsTableId,
      rowId: roomId,
    });
  } catch (cause) {
    if (cause instanceof AppwriteException && cause.code === 404) {
      throw new HttpError(404, 'No se encontró la sala solicitada.');
    }
    throw cause;
  }
}

export async function sendMessage(body, userId, tables, config, logError) {
  const message = validateMessagePayload(body, userId);
  const room = await getRoom(tables, config, message.salaId);
  if (room.cliente_id !== userId && room.vendedor_id !== userId) {
    throw new HttpError(403, 'No eres participante de esta sala.');
  }

  const createdAt = new Date().toISOString();
  const preview =
    message.tipo === 'texto'
      ? message.texto
      : message.tipo === 'imagen'
        ? '[Imagen]'
        : '[Sticker]';
  const permissions = [
    Permission.read(Role.user(room.cliente_id)),
    Permission.read(Role.user(room.vendedor_id)),
  ];
  const transaction = await tables.createTransaction({ ttl: 30 });

  try {
    const createdMessage = await tables.createRow({
      databaseId: config.databaseId,
      tableId: config.messagesTableId,
      rowId: ID.unique(),
      data: {
        sala_id: message.salaId,
        autor_id: userId,
        tipo: message.tipo,
        texto: message.texto,
        media_url: message.mediaUrl,
        creado_en: createdAt,
      },
      permissions,
      transactionId: transaction.$id,
    });
    await tables.updateRow({
      databaseId: config.databaseId,
      tableId: config.roomsTableId,
      rowId: message.salaId,
      data: { ultimo_texto: preview, ultimo_en: createdAt },
      transactionId: transaction.$id,
    });
    await tables.updateTransaction({
      transactionId: transaction.$id,
      commit: true,
    });
    return createdMessage;
  } catch (cause) {
    try {
      await tables.updateTransaction({
        transactionId: transaction.$id,
        rollback: true,
      });
    } catch (rollbackCause) {
      logError(
        rollbackCause instanceof Error
          ? `No se pudo revertir la transacción de chat: ${rollbackCause.message}`
          : 'No se pudo revertir la transacción de chat.',
      );
    }
    throw cause;
  }
}

export default async function ({ req, res, error }) {
  if (req.method !== 'POST') {
    return res.json({ error: 'Método no permitido.' }, 405);
  }
  if (!isRecord(req.bodyJson)) {
    return res.json({ error: 'El cuerpo de la solicitud no es válido.' }, 400);
  }

  try {
    const config = configFromEnvironment(req.headers);
    const { userId, supabase, tables } = await authenticate(req, config);
    const body = req.bodyJson;

    if (body.action === 'getOrCreateRoom') {
      const room = await getOrCreateRoom(body, userId, supabase, tables, config);
      return res.json(room);
    }
    if (body.action === 'sendMessage') {
      const message = await sendMessage(body, userId, tables, config, error);
      return res.json(message);
    }
    return res.json({ error: 'La operación solicitada no es válida.' }, 400);
  } catch (cause) {
    if (cause instanceof HttpError) {
      return res.json({ error: cause.message }, cause.status);
    }

    error(
      cause instanceof Error
        ? `Falló una operación del gateway de chat: ${cause.message}`
        : 'Falló una operación desconocida del gateway de chat.',
    );
    return res.json({ error: 'No se pudo completar la operación de chat.' }, 500);
  }
}
