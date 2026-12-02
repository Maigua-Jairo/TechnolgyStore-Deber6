# Data Architecture & Persistence Layer

The application currently uses Supabase for authentication, product catalog, chat, and image storage, with Appwrite authentication synchronization already in place. The Appwrite TablesDB chat adapter and write gateway are prepared, but chat remains wired to Supabase until the Appwrite tables and Function are deployed.

## Database Configuration

| Service/Module | DB Type | Profile | Driver | Connection | Migration Tool |
| --- | --- | --- | --- | --- | --- |
| Authentication and profiles | Supabase PostgreSQL | Shared environment configuration | `@supabase/supabase-js` | Supabase endpoint from environment | None found in repository |
| Product catalog | Supabase PostgreSQL | Shared environment configuration | `@supabase/supabase-js` | Supabase endpoint from environment | None found in repository |
| Chat, current | Supabase PostgreSQL | Shared environment configuration | `@supabase/supabase-js` | Supabase endpoint from environment | None found in repository |
| Chat, target | Appwrite TablesDB | Shared environment configuration | `react-native-appwrite`, `node-appwrite` Function | Appwrite endpoint from environment | Console-managed; schema not yet provisioned |
| Chat image files | Supabase Storage | Shared environment configuration | `@supabase/supabase-js` Storage API | Supabase endpoint from environment | Not applicable |

## Data Ownership per Service

| Service | Tables Owned | ORM Framework | Caching | Notes |
| --- | --- | --- | --- | --- |
| Authentication | `perfiles` in Supabase; corresponding Appwrite user identities | None | None found | Supabase remains the source of identity and role data; Appwrite sessions are synchronized through a Function |
| Product catalog | `productos` in Supabase | None | None found | Catalog remains in Supabase |
| Chat | `salas` and `mensajes` in Supabase today; planned `rooms` and `messages` in Appwrite | None | None found | The Appwrite gateway validates identity and assigns participant-only row read permissions |
| Media | `chat-media` Supabase Storage bucket | None | None found | Messages retain the resulting public URL |
| Stickers | No owned tables | None | None found | Sticker search is delegated to GIPHY |

## Entity Model

The domain model includes users, products, chat rooms, seller room summaries, and messages. The target Appwrite row model keeps product and participant display-name snapshots on rooms and stores media URLs rather than file contents.

<!-- mermaid-checked: every attribute is `<type> <name> [<key>] ["<description>"]` with at most one of PK/FK/UK, no \n in descriptions, no {} in descriptions, every relationship label is double-quoted -->
```mermaid
erDiagram
    Profile ||--o{ Room : "client participant"
    Profile ||--o{ Room : "seller participant"
    Product ||--o{ Room : "product context"
    Room ||--o{ Message : "contains"
    Profile ||--o{ Message : "author"
    Profile {
        string id PK
        string nombre
        string role
        string email
    }
    Product {
        string id PK
        string nombre
        string categoria
        decimal precio
        string imagenUrl
    }
    Room {
        string id PK
        string productoId FK
        string clienteId FK
        string vendedorId FK
        string nombreProducto
        string nombreCliente
        string ultimoTexto
        datetime ultimoEn
        datetime creadaEn
    }
    Message {
        string id PK
        string salaId FK
        string autorId FK
        string tipo
        string texto
        string mediaUrl
        datetime creadoEn
    }
```

Sources: [User](../../../../../src/domain/entities/User.ts), [Product](../../../../../src/domain/entities/Product.ts), [ChatRoom](../../../../../src/domain/entities/ChatRoom.ts), [Message](../../../../../src/domain/entities/Message.ts), and [ResumenSala](../../../../../src/domain/entities/ResumenSala.ts).

## Key Repository Methods

| Service | Repository | Notable Methods | Purpose |
| --- | --- | --- | --- |
| Authentication | `AuthRepository` (`src/domain/repositories/AuthRepository.ts`) | `iniciarSesion`, `cerrarSesion`, `obtenerUsuarioActual` | Authenticates with Supabase and synchronizes the Appwrite session |
| Chat | `ChatRepository` (`src/domain/repositories/ChatRepository.ts`) | `obtenerOCrearSala`, `obtenerSalasDelVendedor`, `obtenerMensajes`, `enviarMensaje`, `suscribirseAMensajes` | Provides room creation, seller inbox, ascending message history, message writes, and realtime updates |
| Product catalog | `ProductRepository` (`src/domain/repositories/ProductRepository.ts`) | `obtenerProductos`, `obtenerProductoPorId` | Reads catalog products and maps them to domain entities |
| Media | `MediaRepository` (`src/domain/repositories/MediaRepository.ts`) | `subirImagen` | Uploads a chat image to Supabase Storage and returns its URL |

## Caching Strategy

No application-level or query-result cache was found in the data sources. Data is fetched from the persistence provider on demand; chat updates are delivered through Supabase Realtime today and Appwrite Realtime after the migration switch.

## Data Ownership Boundaries

Supabase currently owns authentication, profiles, products, chat rooms, messages, and chat images. The migration keeps authentication, profiles, products, and image storage in Supabase while moving chat rows and realtime events to Appwrite. The Appwrite Function checks that the Supabase bearer token and Appwrite user resolve to the same user, reads the product and client profile through that user's Supabase session, and performs chat writes with participant-specific row read permissions. The app's domain repository contract is unchanged. The Appwrite schema is not yet deployed, so the dependency container intentionally continues to use the Supabase chat source.

### Data Classification & Sensitivity

| Entity | Sensitive Fields | Classification (PII/PHI/PCI/None) | Controls in Place |
| --- | --- | --- | --- |
| Profile | `nombre`, `email` | PII | Supabase row-level policies are used by the app; no field-level encryption or masking was found |
| Product | None identified | None | Catalog access is managed by Supabase policies |
| Room | `nombreCliente` snapshot and participant IDs | PII | Appwrite gateway assigns read permission to the client and seller; table Row Security must be enabled before deployment |
| Message | `autorId`, text content, and media URL | PII | Appwrite gateway assigns read permission to room participants; image bytes remain in Supabase Storage |

No PHI or PCI fields were identified. Provider-managed encryption at rest is not verified by repository configuration; no application-level field encryption or masking was found.
