import { AppwriteException, Client, Users } from 'node-appwrite';
import { createClient } from '@supabase/supabase-js';

function bearerToken(authorization) {
  if (typeof authorization !== 'string') return null;

  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

export default async function ({ req, res, error }) {
  if (req.method !== 'POST') {
    return res.json({ error: 'Método no permitido.' }, 405);
  }

  const accessToken = bearerToken(req.headers.authorization);
  if (!accessToken) {
    return res.json({ error: 'Se requiere una sesión válida de Supabase.' }, 401);
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const appwriteEndpoint = process.env.APPWRITE_ENDPOINT;
  const appwriteProjectId = process.env.APPWRITE_FUNCTION_PROJECT_ID;
  const functionKey = req.headers['x-appwrite-key'];

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !appwriteEndpoint ||
    !appwriteProjectId ||
    typeof functionKey !== 'string'
  ) {
    error('Falta configuración requerida para el puente de autenticación.');
    return res.json({ error: 'El puente de autenticación no está configurado.' }, 500);
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
    const { data, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !data.user) {
      return res.json({ error: 'La sesión de Supabase no es válida.' }, 401);
    }

    const client = new Client()
      .setEndpoint(appwriteEndpoint)
      .setProject(appwriteProjectId)
      .setKey(functionKey);
    const users = new Users(client);
    let appwriteUser;

    try {
      appwriteUser = await users.get({ userId: data.user.id });
    } catch (cause) {
      if (!(cause instanceof AppwriteException) || cause.code !== 404) {
        throw cause;
      }

      appwriteUser = await users.create({
        userId: data.user.id,
        email: data.user.email,
      });
    }

    const customToken = await users.createToken({
      userId: appwriteUser.$id,
      length: 32,
      expire: 300,
    });

    return res.json({
      userId: appwriteUser.$id,
      secret: customToken.secret,
    });
  } catch (cause) {
    error(
      cause instanceof Error
        ? `No se pudo crear la sesión Appwrite: ${cause.message}`
        : 'No se pudo crear la sesión Appwrite por un error desconocido.',
    );
    return res.json({ error: 'No se pudo establecer la sesión de Appwrite.' }, 500);
  }
}
