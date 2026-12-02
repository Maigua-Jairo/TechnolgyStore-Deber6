import {
  Query,
  type Account,
  type Client,
  type Functions,
  type Models,
  type TablesDB,
} from 'react-native-appwrite';
import { AppwriteChatDataSource } from '../../src/data/appwrite/AppWriteChatDataSource';

jest.mock('react-native-appwrite', () => ({
  ExecutionMethod: { POST: 'POST' },
  Query: {
    equal: (attribute: string, value: string) =>
      JSON.stringify({ method: 'equal', attribute, values: [value] }),
    orderAsc: (attribute: string) => JSON.stringify({ method: 'orderAsc', attribute }),
    orderDesc: (attribute: string) => JSON.stringify({ method: 'orderDesc', attribute }),
    limit: (value: number) => JSON.stringify({ method: 'limit', values: [value] }),
    offset: (value: number) => JSON.stringify({ method: 'offset', values: [value] }),
  },
}));

const config = {
  databaseId: 'chat-db',
  roomsTableId: 'rooms',
  messagesTableId: 'messages',
  gatewayFunctionId: 'chat-gateway',
};

function row(values: Record<string, unknown>): Models.DefaultRow {
  const timestamp = '2026-01-01T00:00:00.000Z';
  return {
    $id: 'row-1',
    $sequence: '1',
    $tableId: 'messages',
    $databaseId: config.databaseId,
    $createdAt: timestamp,
    $updatedAt: timestamp,
    $permissions: [],
    ...values,
  } as unknown as Models.DefaultRow;
}

function createDataSource({
  rows = [],
  executionBody = '',
  executionStatusCode = 200,
}: {
  rows?: Models.DefaultRow[];
  executionBody?: string;
  executionStatusCode?: number;
} = {}) {
  const queriesUsed: string[][] = [];
  const listRows = jest.fn(async ({ queries = [] }: { queries?: string[] }) => {
    queriesUsed.push(queries);
    return { rows, total: rows.length };
  });
  const createExecution = jest.fn().mockResolvedValue({
    status: 'completed',
    responseStatusCode: executionStatusCode,
    responseBody: executionBody,
  });
  const unsubscribe = jest.fn();
  let onRealtime:
    | ((event: { events: string[]; payload: Models.DefaultRow }) => void)
    | undefined;
  const subscribe = jest.fn(
    (
      _channel: string | string[],
      callback: (event: { events: string[]; payload: Models.DefaultRow }) => void,
    ) => {
      onRealtime = callback;
      return unsubscribe;
    },
  );
  const auth = { obtenerTokenAccesoActual: jest.fn().mockResolvedValue('supabase-token') };
  const appwriteAccount = {
    createJWT: jest.fn().mockResolvedValue({ jwt: 'appwrite-user-jwt' }),
  };

  const dataSource = new AppwriteChatDataSource(
    config,
    { listRows } as unknown as Pick<TablesDB, 'listRows'>,
    { createExecution } as unknown as Pick<Functions, 'createExecution'>,
    { subscribe } as unknown as Pick<Client, 'subscribe'>,
    auth,
    appwriteAccount as unknown as Pick<Account, 'createJWT'>,
  );

  return {
    dataSource,
    listRows,
    createExecution,
    queriesUsed,
    auth,
    subscribe,
    unsubscribe,
    emitRealtime: (event: { events: string[]; payload: Models.DefaultRow }) =>
      onRealtime?.(event),
  };
}

describe('AppwriteChatDataSource', () => {
  it('invoca el gateway autenticado para obtener o crear una sala', async () => {
    const remoteRoom = {
      ...row({ $tableId: config.roomsTableId }),
      producto_id: 'product-1',
      cliente_id: 'client-1',
      vendedor_id: 'seller-1',
      creada_en: '2026-01-01T00:00:00.000Z',
    };
    const { dataSource, createExecution } = createDataSource({
      executionBody: JSON.stringify(remoteRoom),
    });

    await expect(dataSource.obtenerOCrearSala('product-1', 'client-1')).resolves.toEqual({
      id: 'row-1',
      producto_id: 'product-1',
      cliente_id: 'client-1',
      vendedor_id: 'seller-1',
      creada_en: '2026-01-01T00:00:00.000Z',
    });

    expect(createExecution).toHaveBeenCalledWith(
      expect.objectContaining({
        functionId: config.gatewayFunctionId,
        body: JSON.stringify({
          action: 'getOrCreateRoom',
          productoId: 'product-1',
          clienteId: 'client-1',
        }),
        headers: expect.objectContaining({
          Authorization: 'Bearer supabase-token',
          'x-appwrite-user-jwt': 'appwrite-user-jwt',
        }),
      }),
    );
  });

  it('lee los mensajes en orden cronológico y traduce las filas al contrato existente', async () => {
    const messages = [
      row({
        $id: 'message-1',
        sala_id: 'room-1',
        autor_id: 'client-1',
        tipo: 'texto',
        texto: 'Hola',
        media_url: null,
        creado_en: '2026-01-01T00:00:00.000Z',
      }),
      row({
        $id: 'message-2',
        sala_id: 'room-1',
        autor_id: 'seller-1',
        tipo: 'imagen',
        texto: null,
        media_url: 'https://storage.example/image.png',
        creado_en: '2026-01-01T00:01:00.000Z',
      }),
    ];
    const { dataSource, queriesUsed } = createDataSource({ rows: messages });

    await expect(dataSource.obtenerMensajes('room-1')).resolves.toEqual([
      {
        id: 'message-1',
        sala_id: 'room-1',
        autor_id: 'client-1',
        tipo: 'texto',
        texto: 'Hola',
        media_url: null,
        creado_en: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'message-2',
        sala_id: 'room-1',
        autor_id: 'seller-1',
        tipo: 'imagen',
        texto: null,
        media_url: 'https://storage.example/image.png',
        creado_en: '2026-01-01T00:01:00.000Z',
      },
    ]);

    expect(queriesUsed[0]).toContain(Query.limit(100));
    expect(queriesUsed[0]).toContain(Query.orderAsc('creado_en'));
    expect(queriesUsed[0]).toContain(Query.equal('sala_id', 'room-1'));
  });

  it('filtra los eventos realtime por sala y libera la suscripción', () => {
    const { dataSource, emitRealtime, subscribe, unsubscribe } = createDataSource();
    const onNuevo = jest.fn();
    const stop = dataSource.suscribirse('room-1', onNuevo);

    expect(subscribe).toHaveBeenCalledWith(
      'databases.chat-db.tables.messages.rows',
      expect.any(Function),
    );

    const payload = row({
      $id: 'message-1',
      sala_id: 'room-1',
      autor_id: 'seller-1',
      tipo: 'texto',
      texto: 'Hola',
      media_url: null,
      creado_en: '2026-01-01T00:00:00.000Z',
    });
    emitRealtime({
      events: ['databases.chat-db.tables.messages.rows.message-1.create'],
      payload: { ...payload, sala_id: 'room-2' },
    });
    expect(onNuevo).not.toHaveBeenCalled();

    emitRealtime({
      events: ['databases.chat-db.tables.messages.rows.message-1.create'],
      payload,
    });
    expect(onNuevo).toHaveBeenCalledWith({
      id: 'message-1',
      sala_id: 'room-1',
      autor_id: 'seller-1',
      tipo: 'texto',
      texto: 'Hola',
      media_url: null,
      creado_en: '2026-01-01T00:00:00.000Z',
    });

    stop();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('expone el error HTTP devuelto por la Function en vez de tratarlo como éxito', async () => {
    const { dataSource } = createDataSource({
      executionBody: JSON.stringify({ error: 'No eres participante de esta sala.' }),
      executionStatusCode: 403,
    });

    await expect(
      dataSource.insertarMensaje('room-1', 'client-1', {
        tipo: 'texto',
        texto: 'Hola',
        media_url: null,
      }),
    ).rejects.toThrow('No eres participante de esta sala.');
  });
});
