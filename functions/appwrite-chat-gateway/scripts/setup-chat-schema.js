import { Client, TablesDB, TablesDBIndexType } from 'node-appwrite';

const config = {
  endpoint: process.env.APPWRITE_ENDPOINT ?? 'https://nyc.cloud.appwrite.io/v1',
  projectId: process.env.APPWRITE_PROJECT_ID ?? '6b0e006d003e75f11a9b',
  databaseId: process.env.APPWRITE_DATABASE_ID ?? '6b0f5d6d000fe83f903c',
  apiKey: process.env.APPWRITE_API_KEY,
};

const tables = [
  {
    id: 'rooms',
    name: 'Chat rooms',
    columns: [
      { key: 'producto_id', type: 'varchar', size: 36, required: true },
      { key: 'cliente_id', type: 'varchar', size: 36, required: true },
      { key: 'vendedor_id', type: 'varchar', size: 36, required: true },
      { key: 'nombre_producto', type: 'varchar', size: 255, required: true },
      { key: 'nombre_cliente', type: 'varchar', size: 255, required: true },
      { key: 'ultimo_texto', type: 'text', required: false },
      { key: 'ultimo_en', type: 'datetime', required: false },
      { key: 'creada_en', type: 'datetime', required: true },
    ],
    indexes: [
      {
        key: 'rooms_producto_cliente_unique',
        type: TablesDBIndexType.Unique,
        columns: ['producto_id', 'cliente_id'],
      },
      {
        key: 'rooms_seller_last_message',
        type: TablesDBIndexType.Key,
        columns: ['vendedor_id', 'ultimo_en'],
      },
    ],
  },
  {
    id: 'messages',
    name: 'Chat messages',
    columns: [
      { key: 'sala_id', type: 'varchar', size: 36, required: true },
      { key: 'autor_id', type: 'varchar', size: 36, required: true },
      {
        key: 'tipo',
        type: 'enum',
        elements: ['texto', 'sticker', 'imagen'],
        required: true,
      },
      { key: 'texto', type: 'text', required: false },
      { key: 'media_url', type: 'text', required: false },
      { key: 'creado_en', type: 'datetime', required: true },
    ],
    indexes: [
      {
        key: 'messages_room_created',
        type: TablesDBIndexType.Key,
        columns: ['sala_id', 'creado_en'],
      },
    ],
  },
];

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function assertColumnMatches(actual, expected, tableId) {
  const mismatches = [];
  const typeMatches =
    actual.type === expected.type ||
    (expected.type === 'enum' && actual.type === 'string');

  if (!typeMatches) mismatches.push(`type=${actual.type}`);
  if (actual.required !== expected.required) {
    mismatches.push(`required=${actual.required}`);
  }
  if (expected.size !== undefined && actual.size !== expected.size) {
    mismatches.push(`size=${actual.size}`);
  }
  if (
    expected.elements &&
    JSON.stringify(actual.elements) !== JSON.stringify(expected.elements)
  ) {
    mismatches.push(`elements=${JSON.stringify(actual.elements)}`);
  }

  if (mismatches.length > 0) {
    throw new Error(
      `Column ${tableId}.${expected.key} has incompatible settings (${mismatches.join(', ')}). ` +
        'No schema changes were made to that column.',
    );
  }
}

function assertIndexMatches(actual, expected, tableId) {
  const sameColumns =
    actual.columns.length === expected.columns.length &&
    actual.columns.every((column, index) => column === expected.columns[index]);

  if (actual.type !== expected.type || !sameColumns) {
    throw new Error(
      `Index ${tableId}.${expected.key} already exists with a different type or column order.`,
    );
  }
}

async function waitForAvailable(getResource, resourceName, initialResource) {
  let resource = initialResource;
  const timeoutAt = Date.now() + 120_000;

  while (Date.now() < timeoutAt) {
    if (resource.status === 'available') return resource;
    if (resource.status === 'failed' || resource.status === 'stuck') {
      throw new Error(
        `${resourceName} status is ${resource.status}: ${resource.error || 'no details provided'}`,
      );
    }

    await wait(1_000);
    resource = await getResource();
  }

  throw new Error(`Timed out while waiting for ${resourceName} to become available.`);
}

async function ensureTable(tablesDb, table) {
  let existing;

  try {
    existing = await tablesDb.getTable({
      databaseId: config.databaseId,
      tableId: table.id,
    });
  } catch (error) {
    if (error?.code !== 404) throw error;

    await tablesDb.createTable({
      databaseId: config.databaseId,
      tableId: table.id,
      name: table.name,
      permissions: [],
      rowSecurity: true,
    });
    console.info(`Created table ${table.id} with Row Security enabled.`);
    return;
  }

  if (existing.rowSecurity !== true || (existing.permissions ?? []).length > 0) {
    await tablesDb.updateTable({
      databaseId: config.databaseId,
      tableId: table.id,
      permissions: [],
      rowSecurity: true,
    });
    console.info(`Secured existing table ${table.id}: empty table permissions, Row Security enabled.`);
  } else {
    console.info(`Table ${table.id} already exists with the expected security settings.`);
  }
}

async function ensureColumn(tablesDb, tableId, column) {
  let existing;

  try {
    existing = await tablesDb.getColumn({
      databaseId: config.databaseId,
      tableId,
      key: column.key,
    });
  } catch (error) {
    if (error?.code !== 404) throw error;

    const params = {
      databaseId: config.databaseId,
      tableId,
      key: column.key,
      required: column.required,
    };

    if (column.type === 'varchar') {
      existing = await tablesDb.createVarcharColumn({
        ...params,
        size: column.size,
      });
    } else if (column.type === 'text') {
      existing = await tablesDb.createTextColumn(params);
    } else if (column.type === 'datetime') {
      existing = await tablesDb.createDatetimeColumn(params);
    } else if (column.type === 'enum') {
      existing = await tablesDb.createEnumColumn({
        ...params,
        elements: column.elements,
      });
    } else {
      throw new Error(`Unsupported column type "${column.type}" for ${tableId}.${column.key}.`);
    }

    console.info(`Created column ${tableId}.${column.key}; waiting for Appwrite.`);
  }

  existing = await waitForAvailable(
    () =>
      tablesDb.getColumn({
        databaseId: config.databaseId,
        tableId,
        key: column.key,
      }),
    `column ${tableId}.${column.key}`,
    existing,
  );
  assertColumnMatches(existing, column, tableId);
}

async function ensureIndex(tablesDb, tableId, index) {
  let existing;

  try {
    existing = await tablesDb.getIndex({
      databaseId: config.databaseId,
      tableId,
      key: index.key,
    });
  } catch (error) {
    if (error?.code !== 404) throw error;

    existing = await tablesDb.createIndex({
      databaseId: config.databaseId,
      tableId,
      key: index.key,
      type: index.type,
      columns: index.columns,
    });
    console.info(`Created index ${tableId}.${index.key}; waiting for Appwrite.`);
  }

  existing = await waitForAvailable(
    () =>
      tablesDb.getIndex({
        databaseId: config.databaseId,
        tableId,
        key: index.key,
      }),
    `index ${tableId}.${index.key}`,
    existing,
  );
  assertIndexMatches(existing, index, tableId);
}

async function setupChatSchema() {
  if (!config.apiKey) {
    throw new Error('Set APPWRITE_API_KEY in your environment before running this script.');
  }

  const client = new Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setKey(config.apiKey);
  const tablesDb = new TablesDB(client);

  for (const table of tables) {
    await ensureTable(tablesDb, table);

    for (const column of table.columns) {
      await ensureColumn(tablesDb, table.id, column);
    }

    for (const index of table.indexes) {
      await ensureIndex(tablesDb, table.id, index);
    }
  }

  console.info('Chat schema is ready. Both tables use Row Security and have no table-level permissions.');
}

setupChatSchema().catch((error) => {
  console.error(`Chat schema setup failed: ${error.message}`);
  process.exitCode = 1;
});
