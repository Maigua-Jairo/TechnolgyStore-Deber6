import {
  type Account,
  ExecutionMethod,
  Query,
  type Client,
  type Functions,
  type Models,
  type TablesDB,
} from 'react-native-appwrite';
import type {
  ChatDataSource,
  MensajeRemoto,
  NuevoMensajeRemoto,
  ResumenSalaRemota,
  SalaRemota,
} from '../contracts/ChatDataSource';

const PAGE_SIZE = 100;

export interface AppwriteChatConfig {
  databaseId: string;
  roomsTableId: string;
  messagesTableId: string;
  gatewayFunctionId: string;
}

export interface SupabaseAccessTokenProvider {
  obtenerTokenAccesoActual(): Promise<string>;
}

type AppwriteRow = Models.DefaultRow;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Appwrite devolvió un campo "${field}" inválido.`);
  }
  return value;
}

function nullableString(value: unknown, field: string): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new Error(`Appwrite devolvió un campo "${field}" inválido.`);
  }
  return value;
}

function aSala(row: Record<string, unknown>): SalaRemota {
  return {
    id: requiredString(row.$id, '$id'),
    producto_id: requiredString(row.producto_id, 'producto_id'),
    cliente_id: requiredString(row.cliente_id, 'cliente_id'),
    vendedor_id: requiredString(row.vendedor_id, 'vendedor_id'),
    creada_en: requiredString(row.creada_en, 'creada_en'),
  };
}

function aResumenSala(row: Record<string, unknown>): ResumenSalaRemota {
  return {
    id: requiredString(row.$id, '$id'),
    producto_id: requiredString(row.producto_id, 'producto_id'),
    nombre_producto: requiredString(row.nombre_producto, 'nombre_producto'),
    nombre_cliente: nullableString(row.nombre_cliente, 'nombre_cliente'),
    ultimo_texto: nullableString(row.ultimo_texto, 'ultimo_texto'),
    ultimo_en: nullableString(row.ultimo_en, 'ultimo_en'),
  };
}

function aMensaje(row: Record<string, unknown>): MensajeRemoto {
  const tipo = requiredString(row.tipo, 'tipo');
  if (tipo !== 'texto' && tipo !== 'sticker' && tipo !== 'imagen') {
    throw new Error('Appwrite devolvió un tipo de mensaje inválido.');
  }

  return {
    id: requiredString(row.$id, '$id'),
    sala_id: requiredString(row.sala_id, 'sala_id'),
    autor_id: requiredString(row.autor_id, 'autor_id'),
    tipo,
    texto: nullableString(row.texto, 'texto'),
    media_url: nullableString(row.media_url, 'media_url'),
    creado_en: requiredString(row.creado_en, 'creado_en'),
  };
}

function errorFromResponse(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body);
    if (isRecord(parsed) && typeof parsed.error === 'string') return parsed.error;
  } catch {
    // Use the raw response when the Function did not return JSON.
  }
  return body || 'La Function no devolvió detalles del error.';
}

export class AppwriteChatDataSource implements ChatDataSource {
  constructor(
    private readonly config: AppwriteChatConfig,
    private readonly tables: Pick<TablesDB, 'listRows'>,
    private readonly functions: Pick<Functions, 'createExecution'>,
    private readonly client: Pick<Client, 'subscribe'>,
    private readonly auth: SupabaseAccessTokenProvider,
    private readonly appwriteAccount: Pick<Account, 'createJWT'>,
  ) {}

  async obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota> {
    const row = await this.ejecutarFunction('getOrCreateRoom', {
      productoId,
      clienteId,
    });
    return aSala(row);
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ResumenSalaRemota[]> {
    const rows = await this.listarTodas<AppwriteRow>(this.config.roomsTableId, (offset) => [
      Query.equal('vendedor_id', vendedorId),
      Query.orderDesc('ultimo_en'),
      Query.limit(PAGE_SIZE),
      Query.offset(offset),
    ]);

    return rows.map(aResumenSala);
  }

  async obtenerMensajes(salaId: string): Promise<MensajeRemoto[]> {
    const rows = await this.listarTodas<AppwriteRow>(this.config.messagesTableId, (offset) => [
      Query.equal('sala_id', salaId),
      Query.orderAsc('creado_en'),
      Query.limit(PAGE_SIZE),
      Query.offset(offset),
    ]);

    return rows.map(aMensaje);
  }

  async insertarMensaje(
    salaId: string,
    autorId: string,
    payload: NuevoMensajeRemoto,
  ): Promise<void> {
    const row = await this.ejecutarFunction('sendMessage', { salaId, autorId, payload });
    aMensaje(row);
  }

  suscribirse(salaId: string, onNuevo: (mensaje: MensajeRemoto) => void): () => void {
    const channel =
      `databases.${this.config.databaseId}.tables.${this.config.messagesTableId}.rows`;

    return this.client.subscribe<AppwriteRow>(channel, (event) => {
      if (!event.events.some((name) => name.endsWith('.create'))) return;

      try {
        const mensaje = aMensaje(event.payload);
        if (mensaje.sala_id === salaId) onNuevo(mensaje);
      } catch (cause) {
        console.error(
          'Appwrite envió un evento de mensaje con formato inválido.',
          cause,
        );
      }
    });
  }

  private async listarTodas<Row extends Models.Row>(
    tableId: string,
    queriesAtOffset: (offset: number) => string[],
  ): Promise<Row[]> {
    const rows: Row[] = [];
    let offset = 0;

    while (true) {
      const page = await this.tables.listRows<Row>({
        databaseId: this.config.databaseId,
        tableId,
        queries: queriesAtOffset(offset),
        total: false,
      });

      rows.push(...page.rows);
      if (page.rows.length < PAGE_SIZE) return rows;
      offset += PAGE_SIZE;
    }
  }

  private async ejecutarFunction(
    action: 'getOrCreateRoom' | 'sendMessage',
    payload: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const [accessToken, appwriteJwt] = await Promise.all([
      this.auth.obtenerTokenAccesoActual(),
      this.appwriteAccount.createJWT(),
    ]);
    const execution = await this.functions.createExecution({
      functionId: this.config.gatewayFunctionId,
      method: ExecutionMethod.POST,
      async: false,
      body: JSON.stringify({ action, ...payload }),
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'x-appwrite-user-jwt': appwriteJwt.jwt,
        'Content-Type': 'application/json',
      },
    });

    if (execution.status !== 'completed') {
      throw new Error(`La Function de chat terminó con estado "${execution.status}".`);
    }
    if (execution.responseStatusCode < 200 || execution.responseStatusCode >= 300) {
      throw new Error(
        `La Function de chat rechazó la solicitud: ${errorFromResponse(
          execution.responseBody,
        )}`,
      );
    }

    let response: unknown;
    try {
      response = JSON.parse(execution.responseBody);
    } catch {
      throw new Error('La Function de chat devolvió una respuesta inválida.');
    }
    if (!isRecord(response)) {
      throw new Error('La Function de chat devolvió una respuesta inválida.');
    }

    return response;
  }
}