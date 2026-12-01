import type { ExecutionMethod } from 'react-native-appwrite';
import {
  appwriteAccount,
  appwriteFunctions,
  authBridgeFunctionId,
} from './appwriteClient';

interface AuthBridgeResponse {
  userId: string;
  secret: string;
  error?: string;
}

function isAuthBridgeResponse(value: unknown): value is AuthBridgeResponse {
  if (typeof value !== 'object' || value === null) return false;

  const response = value as Record<string, unknown>;
  return (
    typeof response.userId === 'string' &&
    typeof response.secret === 'string' &&
    (response.error === undefined || typeof response.error === 'string')
  );
}

function responseErrorMessage(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'error' in parsed &&
      typeof parsed.error === 'string'
    ) {
      return parsed.error;
    }
  } catch {
    // Keep the original response body as a useful fallback below.
  }

  return body || 'La Function no devolvió detalles del error.';
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error desconocido.';
}

function isUnauthorizedError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 401
  );
}

export class AppwriteAuthDataSource {
  async asegurarSesion(accessToken: string, expectedUserId: string): Promise<void> {
    if (!accessToken) {
      throw new Error('Supabase no devolvió un token de acceso válido.');
    }

    const currentUser = await this.obtenerUsuarioActual();
    if (currentUser?.$id === expectedUserId) return;

    if (currentUser) {
      await appwriteAccount.deleteSession({ sessionId: 'current' });
    }

    const execution = await appwriteFunctions.createExecution({
      functionId: authBridgeFunctionId,
      method: 'POST' as ExecutionMethod,
      async: false,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (execution.status !== 'completed') {
      throw new Error(
        `La Function de autenticación terminó con estado "${execution.status}".`,
      );
    }

    if (execution.responseStatusCode < 200 || execution.responseStatusCode >= 300) {
      throw new Error(
        `La Function de autenticación rechazó la solicitud: ${responseErrorMessage(
          execution.responseBody,
        )}`,
      );
    }

    let response: unknown;
    try {
      response = JSON.parse(execution.responseBody);
    } catch {
      throw new Error('La Function de autenticación devolvió una respuesta inválida.');
    }

    if (!isAuthBridgeResponse(response)) {
      throw new Error('La Function de autenticación no devolvió el token esperado.');
    }

    if (response.userId !== expectedUserId) {
      throw new Error('El usuario devuelto por Appwrite no coincide con Supabase.');
    }

    await appwriteAccount.createSession({
      userId: response.userId,
      secret: response.secret,
    });
  }

  async cerrarSesion(): Promise<void> {
    try {
      await appwriteAccount.deleteSession({ sessionId: 'current' });
    } catch (error) {
      if (isUnauthorizedError(error)) return;
      throw new Error(`Appwrite no pudo cerrar la sesión: ${errorMessage(error)}`);
    }
  }

  private async obtenerUsuarioActual() {
    try {
      return await appwriteAccount.get();
    } catch (error) {
      if (isUnauthorizedError(error)) return null;
      throw new Error(`Appwrite no pudo recuperar la sesión: ${errorMessage(error)}`);
    }
  }
}
