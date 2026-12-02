# Appwrite chat gateway

This Function is the only client-facing write path for chat. It checks that the
Appwrite user and Supabase session belong to the same user, reads the product
and client profile through that user's Supabase session, and assigns row-level
read access only to the client and seller. Keep table-level permissions empty.

## Function configuration

Set the Function entrypoint to `index.js` and deploy the contents of this
directory (`functions/appwrite-chat-gateway`) as the Function source. The root
entrypoint re-exports the handler implemented in `src/main.js`.

Set these Function variables:

- `APPWRITE_ENDPOINT`
- `APPWRITE_CHAT_DATABASE_ID` (`6b0f5d6d000fe83f903c`)
- `APPWRITE_CHAT_ROOMS_TABLE_ID` (`rooms`)
- `APPWRITE_CHAT_MESSAGES_TABLE_ID` (`messages`)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

The client sends its short-lived Appwrite user JWT in
`x-appwrite-user-jwt`; the Function validates it with Appwrite and checks that
the Appwrite user ID matches the Supabase session. Appwrite injects
`APPWRITE_FUNCTION_PROJECT_ID` and `x-appwrite-key` for each execution. Grant the Function `rows.read` and
`rows.write`; `databases.write` is also needed for the message/room transaction
operations. Restrict execution access to authenticated users; the Function
validates both session identities.

## TablesDB schema

Enable Row Security on both tables and do not grant table-level read, create,
update, or delete access.

`rooms` columns:

| Column | Type | Required |
| --- | --- | --- |
| `producto_id` | varchar | yes |
| `cliente_id` | varchar | yes |
| `vendedor_id` | varchar | yes |
| `nombre_producto` | varchar | yes |
| `nombre_cliente` | varchar | yes |
| `ultimo_texto` | text | no |
| `ultimo_en` | datetime | no |
| `creada_en` | datetime | yes |

`messages` columns:

| Column | Type | Required |
| --- | --- | --- |
| `sala_id` | varchar | yes |
| `autor_id` | varchar | yes |
| `tipo` | enum (`texto`, `sticker`, `imagen`) | yes |
| `texto` | text | no |
| `media_url` | text | no |
| `creado_en` | datetime | yes |

Create these indexes:

- Unique `rooms(producto_id, cliente_id)`
- Key `rooms(vendedor_id, ultimo_en)`
- Key `messages(sala_id, creado_en)`

The client needs the deployed Function ID in
`EXPO_PUBLIC_APPWRITE_CHAT_FUNCTION_ID` before the dependency container can be
switched to `AppwriteChatDataSource`. Image uploads remain in Supabase Storage.
