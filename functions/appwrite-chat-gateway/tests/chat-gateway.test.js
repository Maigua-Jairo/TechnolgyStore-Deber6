import assert from 'node:assert/strict';
import test from 'node:test';
import { Permission, Role } from 'node-appwrite';
import { authenticate, sendMessage } from '../src/main.js';

const config = {
  databaseId: 'chat-db',
  roomsTableId: 'rooms',
  messagesTableId: 'messages',
};

const room = {
  $id: 'room-1',
  cliente_id: 'client-1',
  vendedor_id: 'seller-1',
};

function request(autorId = 'client-1') {
  return {
    salaId: 'room-1',
    autorId,
    payload: {
      tipo: 'texto',
      texto: 'Hola',
      media_url: null,
    },
  };
}

test('rejects a message whose claimed author is not the authenticated user', async () => {
  const tables = {
    getRow: async () => {
      throw new Error('Should not read the room before validating the author');
    },
  };

  await assert.rejects(
    sendMessage(request('another-user'), 'client-1', tables, config, () => {}),
    (cause) => cause.status === 400,
  );
});

test('requires an explicit Appwrite user JWT for gateway authentication', async () => {
  await assert.rejects(
    authenticate(
      { headers: { authorization: 'Bearer supabase-token' } },
      { endpoint: 'https://appwrite.example/v1', projectId: 'project-1' },
    ),
    (cause) => cause.status === 401 && cause.message === 'Se requiere una sesión válida de Appwrite.',
  );
});

test('rejects a non-participant before opening a write transaction', async () => {
  let transactionCreated = false;
  const tables = {
    getRow: async () => room,
    createTransaction: async () => {
      transactionCreated = true;
      return { $id: 'transaction-1' };
    },
  };

  await assert.rejects(
    sendMessage(request('outsider'), 'outsider', tables, config, () => {}),
    (cause) => cause.status === 403,
  );
  assert.equal(transactionCreated, false);
});

test('creates a participant-readable message and updates the room in one transaction', async () => {
  let createdRow;
  let updatedRow;
  let committed = false;
  let transactionOptions;
  const tables = {
    getRow: async () => room,
    createTransaction: async (options) => {
      transactionOptions = options;
      return { $id: 'transaction-1' };
    },
    createRow: async (params) => {
      createdRow = params;
      return { $id: 'message-1', ...params.data };
    },
    updateRow: async (params) => {
      updatedRow = params;
      return {};
    },
    updateTransaction: async (params) => {
      committed = params.commit === true;
      return {};
    },
  };

  await sendMessage(request(), 'client-1', tables, config, () => {});

  assert.equal(createdRow.data.autor_id, 'client-1');
  assert.equal(createdRow.transactionId, 'transaction-1');
  assert.deepEqual(createdRow.permissions, [
    Permission.read(Role.user('client-1')),
    Permission.read(Role.user('seller-1')),
  ]);
  assert.equal(updatedRow.rowId, 'room-1');
  assert.equal(updatedRow.transactionId, 'transaction-1');
  assert.equal(transactionOptions.ttl, 60);
  assert.equal(committed, true);
});

test('preserves the write error when transaction rollback also fails', async () => {
  const loggedErrors = [];
  const tables = {
    getRow: async () => room,
    createTransaction: async () => ({ $id: 'transaction-1' }),
    createRow: async () => {
      throw new Error('message write failed');
    },
    updateTransaction: async () => {
      throw new Error('rollback failed');
    },
  };

  await assert.rejects(
    sendMessage(request(), 'client-1', tables, config, (message) =>
      loggedErrors.push(message),
    ),
    /message write failed/,
  );
  assert.equal(loggedErrors.length, 1);
  assert.match(loggedErrors[0], /rollback failed/);
});
