# Contexto Completo del Proyecto CV-CREATOR-APP


================================================
📄 ARCHIVO: .claude\settings.json
================================================

{
  "enabledPlugins": {
    "expo@claude-plugins-official": true
  }
}


================================================
📄 ARCHIVO: .gitignore
================================================

# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts
.env

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*.local

# typescript
*.tsbuildinfo

example

# generated native folders
/ios
/android


================================================
📄 ARCHIVO: AGENTS.md
================================================

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md


================================================
📄 ARCHIVO: app\(auth)\Login.tsx
================================================

import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { RoleCombobox } from '../../src/presentation/components/common/RoleCombobox';
import { Role } from '../../src/domain/entities/User';
import { colors } from '../../src/presentation/theme/colors';

export default function LoginScreen() {
  const { iniciarSesion, cargando, error, usuario } = useAuth();
  const [rol, setRol] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function onIngresar() {
    await iniciarSesion(rol, email.trim(), password);
  }

  if (usuario) {
    return (
      <Redirect
        href={usuario.role === 'client' ? '/(client)/catalog' : '/(seller)/ibox'}
      />
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Nexus Gear</Text>
      <Text style={styles.subtitulo}>Ingresa para continuar</Text>

      <RoleCombobox valor={rol} onChange={setRol} />

      <TextInput
        style={styles.input}
        placeholder="Correo"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.boton, cargando && styles.botonDeshabilitado]}
        onPress={onIngresar}
        disabled={cargando}
      >
        {cargando ? (
          <ActivityIndicator color={colors.fondo} />
        ) : (
          <Text style={styles.textoBoton}>Ingresar</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: colors.fondo,
  },
  titulo: { color: colors.acento, fontSize: 32, fontWeight: '800' },
  subtitulo: { color: colors.muted, fontSize: 16, marginBottom: 8 },
  input: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.superficie,
    backgroundColor: colors.superficie,
    color: colors.texto,
    fontSize: 16,
  },
  error: { color: colors.rosa },
  boton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.acento,
  },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: colors.fondo, fontWeight: '700', fontSize: 16 },
});

================================================
📄 ARCHIVO: app\(client)\catalog.tsx
================================================

import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useCatalog } from '../../src/presentation/hooks/useCatalog';
import { getOrCreateRoomUseCase } from '../../src/di/container';
import { Categoria, Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { ProductCard } from '../../src/presentation/components/catalog/ProductCard';
import { colors } from '../../src/presentation/theme/colors';

const CATEGORIAS: { etiqueta: string; valor?: Categoria }[] = [
  { etiqueta: 'Todo' },
  { etiqueta: 'Laptops', valor: 'laptop' },
  { etiqueta: 'Celulares', valor: 'smartphone' },
  { etiqueta: 'Tablets', valor: 'tablet' },
  { etiqueta: 'Consolas', valor: 'consola' },
  { etiqueta: 'Monitores', valor: 'monitor' },
  { etiqueta: 'Teclados', valor: 'teclado' },
  { etiqueta: 'Mouse', valor: 'mouse' },
  { etiqueta: 'Audifonos', valor: 'audifonos' },
  { etiqueta: 'Almacenamiento', valor: 'almacenamiento' },
  { etiqueta: 'Accesorios', valor: 'accesorio' },
];

export default function CatalogScreen() {
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { productos, cargando, error, reintentar, seleccionarCategoria, categoria } = useCatalog();
  const [creandoSala, setCreandoSala] = useState<string | null>(null);

  async function consultarProducto(producto: Product) {
    if (!usuario || creandoSala) return;

    setCreandoSala(producto.id);
    try {
      const sala = await getOrCreateRoomUseCase.ejecutar(producto.id, usuario);
      router.push({
        pathname: '/chat/[roomId]',
        params: { roomId: sala.id, productoId: producto.id },
      });
    } catch (e) {
      Alert.alert(
        'No se pudo abrir la consulta',
        e instanceof Error ? e.message : 'Intenta nuevamente',
      );
    } finally {
      setCreandoSala(null);
    }
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Catálogo</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categorias}>
        {CATEGORIAS.map((opcion) => (
          <Pressable
            key={opcion.etiqueta}
            style={[styles.chip, categoria === opcion.valor && styles.chipActivo]}
            onPress={() => seleccionarCategoria(opcion.valor)}
          >
            <Text style={[styles.textoChip, categoria === opcion.valor && styles.textoChipActivo]}>
              {opcion.etiqueta}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {error && (
        <View style={styles.estado}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={reintentar}>
            <Text style={styles.reintentar}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      {cargando ? (
        <View style={styles.estado}>
          <ActivityIndicator color={colors.acento} />
          <Text style={styles.textoEstado}>Cargando productos...</Text>
        </View>
      ) : (
        <FlatList
          data={productos}
          numColumns={2}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.productos}
          ListEmptyComponent={
            <Text style={styles.textoEstado}>No hay productos en esta categoría.</Text>
          }
          renderItem={({ item }) => (
            <ProductCard
              producto={item}
              onPress={consultarProducto}
              deshabilitada={creandoSala !== null}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 10, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { color: colors.texto, fontSize: 24, fontWeight: '700', marginVertical: 8 },
  categorias: { gap: 8, paddingVertical: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: colors.superficie },
  chipActivo: { backgroundColor: colors.acento },
  textoChip: { color: colors.texto, fontSize: 13 },
  textoChipActivo: { color: colors.fondo, fontWeight: '700' },
  estado: { alignItems: 'center', gap: 10, padding: 20 },
  textoEstado: { color: colors.muted, textAlign: 'center', padding: 20 },
  error: { color: colors.rosa, textAlign: 'center' },
  reintentar: { color: colors.acento, fontWeight: '700' },
  productos: { paddingBottom: 16 },
});

================================================
📄 ARCHIVO: app\(client)\_layout.tsx
================================================

import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';

export default function ClientLayout() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;
  if (usuario.role !== 'client') return <Redirect href="/(seller)/ibox" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}

================================================
📄 ARCHIVO: app\(seller)\ibox.tsx
================================================

import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useInbox } from '../../src/presentation/hooks/useInbox';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { colors } from '../../src/presentation/theme/colors';

export default function InboxScreen() {
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { salas, productos, cargando, error, reintentar } = useInbox(usuario?.id ?? '');

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Consultas activas</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator color={colors.acento} />
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.boton} onPress={reintentar}>
            <Text style={styles.textoBoton}>Reintentar</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={salas}
          keyExtractor={(s) => s.id}
          ListEmptyComponent={
            <Text style={styles.vacio}>Aún no tienes consultas de clientes</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.tarjeta}
              onPress={() =>
                router.push({
                  pathname: '/chat/[roomId]',
                  params: { roomId: item.id, productoId: item.productId },
                })
              }
            >
              <Text style={styles.nombre} numberOfLines={1}>
                {productos.get(item.productId)?.nombre ?? 'Producto'}
              </Text>
              <Text style={styles.detalle}>Toca para responder</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: colors.fondo },
  titulo: { color: colors.texto, fontSize: 24, fontWeight: '800', marginBottom: 16 },
  tarjeta: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: colors.superficie,
    borderLeftWidth: 3,
    borderLeftColor: colors.acento,
  },
  nombre: { color: colors.texto, fontSize: 16, fontWeight: '700' },
  detalle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  vacio: { color: colors.muted, textAlign: 'center', marginTop: 40 },
  error: { color: colors.rosa },
  boton: { padding: 12, borderRadius: 12, backgroundColor: colors.acento },
  textoBoton: { color: colors.fondo, fontWeight: '700' },
});

================================================
📄 ARCHIVO: app\(seller)\_layout.tsx
================================================

import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';

export default function SellerLayout() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;
  if (usuario.role !== 'seller') return <Redirect href="/(client)/catalog" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}

================================================
📄 ARCHIVO: app\chat\[roomId].tsx
================================================

import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../src/presentation/hooks/useAuth';
import { useChatRoom } from '../../src/presentation/hooks/useChatRoom';
import { getProductUseCase } from '../../src/di/container';
import { Product } from '../../src/domain/entities/Product';
import { LogoutButton } from '../../src/presentation/components/common/LogoutButton';
import { PinnedProductBanner } from '../../src/presentation/components/chat/PinnedProductBanner';
import { MessageBubble } from '../../src/presentation/components/chat/MessageBuble';
import { ChatInputBar } from '../../src/presentation/components/chat/ChatInputBar';
import { colors } from '../../src/presentation/theme/colors';

export default function ChatRoomScreen() {
  const { roomId, productoId } = useLocalSearchParams<{ roomId: string; productoId: string }>();
  const { usuario, cerrarSesion, cargando: authCargando } = useAuth();
  const { mensajes, cargando, error, enviar } = useChatRoom(roomId, usuario?.id ?? '');
  const [producto, setProducto] = useState<Product | null>(null);
  const [errorProducto, setErrorProducto] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    const productoSolicitado = productoId
      ? getProductUseCase.ejecutar(productoId)
      : Promise.reject(new Error('No se indicó el producto de esta conversación.'));

    productoSolicitado
      .then((resultado) => {
        if (!activo) return;
        setProducto(resultado);
        setErrorProducto(null);
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setProducto(null);
        setErrorProducto(e instanceof Error ? e.message : 'No se pudo cargar el producto.');
      });

    return () => {
      activo = false;
    };
  }, [productoId]);

  const ordenados = mensajes;

  return (
    <KeyboardAvoidingView
      style={styles.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Consulta</Text>
        <LogoutButton cerrarSesion={cerrarSesion} deshabilitado={authCargando} />
      </View>
      {producto && <PinnedProductBanner nombre={producto.nombre} precio={producto.precio} />}
      {errorProducto && <Text style={styles.error}>{errorProducto}</Text>}

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator color={colors.acento} />
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={ordenados}
          inverted
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.vacio}>Haz tu primera pregunta sobre este producto</Text>
          }
          renderItem={({ item }) => (
            <MessageBubble
              texto={item.texto}
              propio={item.autorId === usuario?.id}
              hora={item.creadoEn.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}
            />
          )}
        />
      )}

      <ChatInputBar onEnviar={enviar} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colors.fondo },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12 },
  titulo: { color: colors.texto, fontSize: 20, fontWeight: '700' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  lista: { paddingVertical: 12 },
  vacio: { color: colors.muted, textAlign: 'center', marginTop: 40, transform: [{ scaleY: -1 }] },
  error: { color: colors.rosa },
});

================================================
📄 ARCHIVO: app\index.tsx
================================================

import { Redirect } from 'expo-router';
import { useAuth } from '../src/presentation/hooks/useAuth';

export default function Index() {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Redirect href="/(auth)/Login" />;

  return <Redirect href={usuario.role === 'client' ? '/(client)/catalog' : '/(seller)/ibox'} />;
}

================================================
📄 ARCHIVO: app\_layout.tsx
================================================

import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

================================================
📄 ARCHIVO: app.json
================================================

{
  "expo": {
    "name": "TechnologyStore-Chat",
    "slug": "TechnologyStore-Chat",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "technologystorechat",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}


================================================
📄 ARCHIVO: context.js
================================================

const fs = require('fs');
const path = require('path');

// Nombre del archivo final que contendrá todo tu código
const OUTPUT_FILE = 'contexto_proyecto.md';
const ROOT_DIR = __dirname;

// Carpetas que ignoramos porque son pesadas o no contienen código fuente útil
const IGNORE_DIRS = [
    'node_modules',
    '.expo',
    '.vscode',
    '.opencode',
    '.git',
    'assets',
    '__tests__',
    '.tamagui'
];

// Archivos específicos que no queremos incluir
const IGNORE_FILES = [
    'package-lock.json',
    'yarn.lock',
    OUTPUT_FILE,
    'export_context.js'
];

// Extensiones permitidas
const ALLOWED_EXTENSIONS = [
    '.js',
    '.jsx',
    '.ts',
    '.tsx',
    '.json',
    '.md'
];

function buildContext(currentPath) {
    const items = fs.readdirSync(currentPath);

    for (const item of items) {
        const itemPath = path.join(currentPath, item);
        const stat = fs.statSync(itemPath);

        if (stat.isDirectory()) {
            if (!IGNORE_DIRS.includes(item)) {
                buildContext(itemPath);
            }
        } else {
            const ext = path.extname(item);
            const isAllowedExtension = ALLOWED_EXTENSIONS.includes(ext);
            const isEnvironmentFile = /^\.env(?:\.|$)/i.test(item);

            // Permitimos archivos de configuración que empiezan con punto
            // (ej. .gitignore, eslint.config.js)
            const isConfigFile = item.startsWith('.') || item.includes('config');

            if (!isEnvironmentFile && !IGNORE_FILES.includes(item) && (isAllowedExtension || isConfigFile)) {
                try {
                    const content = fs.readFileSync(itemPath, 'utf8');
                    const relativePath = path.relative(ROOT_DIR, itemPath);

                    // Separador visual claro para que la IA distinga entre archivos
                    const separator = `\n\n================================================\n`;
                    const fileHeader = `📄 ARCHIVO: ${relativePath}\n================================================\n\n`;

                    fs.appendFileSync(
                        path.join(ROOT_DIR, OUTPUT_FILE),
                        separator + fileHeader + content
                    );

                } catch (error) {
                    console.error(`Error leyendo ${itemPath}:`, error.message);
                }
            }
        }
    }
}

// 1. Inicializar y limpiar el archivo de salida
fs.writeFileSync(
    path.join(ROOT_DIR, OUTPUT_FILE),
    '# Contexto Completo del Proyecto CV-CREATOR-APP\n'
);

console.log('⏳ Recopilando código...');

// 2. Ejecutar la lectura
buildContext(ROOT_DIR);

console.log(`✅ ¡Listo! Todo tu código se ha consolidado en el archivo: ${OUTPUT_FILE}`);

================================================
📄 ARCHIVO: eslint.config.js
================================================

// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  }
]);


================================================
📄 ARCHIVO: expo-env.d.ts
================================================

/// <reference types="expo/types" />

// NOTE: This file should not be edited and should be in your git ignore

================================================
📄 ARCHIVO: jest.config.js
================================================

module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
};

================================================
📄 ARCHIVO: package.json
================================================

{
  "name": "technologystore-chat",
  "main": "expo-router/entry",
  "version": "1.0.0",
  "dependencies": {
    "@expo/ui": "~57.0.26",
    "@react-native-async-storage/async-storage": "2.2.0",
    "@supabase/supabase-js": "^2.120.0",
    "appwrite": "^29.5.0",
    "expo": "~57.0.34",
    "expo-constants": "~57.0.25",
    "expo-device": "~57.0.2",
    "expo-font": "~57.0.4",
    "expo-glass-effect": "~57.0.5",
    "expo-image": "~57.0.5",
    "expo-linking": "~57.0.14",
    "expo-router": "~57.0.32",
    "expo-splash-screen": "~57.0.12",
    "expo-status-bar": "~57.0.1",
    "expo-symbols": "~57.0.3",
    "expo-system-ui": "~57.0.4",
    "expo-web-browser": "~57.0.3",
    "jest-expo": "~57.0.6",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-native": "0.86.3",
    "react-native-gesture-handler": "~2.32.0",
    "react-native-reanimated": "4.5.1",
    "react-native-safe-area-context": "~5.7.0",
    "react-native-screens": "~4.26.0",
    "react-native-url-polyfill": "^4.0.0",
    "react-native-web": "~0.21.0",
    "react-native-worklets": "0.10.1"
  },
  "devDependencies": {
    "@types/jest": "^30.0.0",
    "@types/node": "^26.6.11",
    "@types/react": "~19.2.2",
    "eslint": "^9.0.0",
    "eslint-config-expo": "~57.0.2",
    "jest": "^29.7.0",
    "typescript": "~6.0.3"
  },
  "scripts": {
    "start": "expo start",
    "reset-project": "node ./scripts/reset-project.js",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "lint": "expo lint",
    "test": "jest"
  },
  "private": true
}


================================================
📄 ARCHIVO: README.md
================================================

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.


================================================
📄 ARCHIVO: scripts\reset-project.js
================================================

#!/usr/bin/env node

/**
 * This script is used to reset the project to a blank state.
 * It deletes or moves the /src and /scripts directories to /example based on user input and creates a new /src/app directory with an index.tsx and _layout.tsx file.
 * You can remove the `reset-project` script from package.json and safely delete this file after running it.
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const root = process.cwd();
const oldDirs = ["src", "scripts"];
const exampleDir = "example";
const newAppDir = "src/app";
const exampleDirPath = path.join(root, exampleDir);

const indexContent = `import { Text, View, StyleSheet } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
`;

const layoutContent = `import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const moveDirectories = async (userInput) => {
  try {
    if (userInput === "y") {
      // Create the app-example directory
      await fs.promises.mkdir(exampleDirPath, { recursive: true });
      console.log(`📁 /${exampleDir} directory created.`);
    }

    // Move old directories to new app-example directory or delete them
    for (const dir of oldDirs) {
      const oldDirPath = path.join(root, dir);
      if (fs.existsSync(oldDirPath)) {
        if (userInput === "y") {
          const newDirPath = path.join(root, exampleDir, dir);
          await fs.promises.rename(oldDirPath, newDirPath);
          console.log(`➡️ /${dir} moved to /${exampleDir}/${dir}.`);
        } else {
          await fs.promises.rm(oldDirPath, { recursive: true, force: true });
          console.log(`❌ /${dir} deleted.`);
        }
      } else {
        console.log(`➡️ /${dir} does not exist, skipping.`);
      }
    }

    // Create new /src/app directory
    const newAppDirPath = path.join(root, newAppDir);
    await fs.promises.mkdir(newAppDirPath, { recursive: true });
    console.log("\n📁 New /src/app directory created.");

    // Create index.tsx
    const indexPath = path.join(newAppDirPath, "index.tsx");
    await fs.promises.writeFile(indexPath, indexContent);
    console.log("📄 src/app/index.tsx created.");

    // Create _layout.tsx
    const layoutPath = path.join(newAppDirPath, "_layout.tsx");
    await fs.promises.writeFile(layoutPath, layoutContent);
    console.log("📄 src/app/_layout.tsx created.");

    console.log("\n✅ Project reset complete. Next steps:");
    console.log(
      `1. Run \`npx expo start\` to start a development server.\n2. Edit src/app/index.tsx to edit the main screen.\n3. Put all your application code in /src, only screens and layout files should be in /src/app.${
        userInput === "y"
          ? `\n4. Delete the /${exampleDir} directory when you're done referencing it.`
          : ""
      }`
    );
  } catch (error) {
    console.error(`❌ Error during script execution: ${error.message}`);
  }
};

rl.question(
  "Do you want to move existing files to /example instead of deleting them? (Y/n): ",
  (answer) => {
    const userInput = answer.trim().toLowerCase() || "y";
    if (userInput === "y" || userInput === "n") {
      moveDirectories(userInput).finally(() => rl.close());
    } else {
      console.log("❌ Invalid input. Please enter 'Y' or 'N'.");
      rl.close();
    }
  }
);


================================================
📄 ARCHIVO: src\data\appwrite\AppWriteChatDataSource.ts
================================================



================================================
📄 ARCHIVO: src\data\appwrite\appwriteClient.ts
================================================



================================================
📄 ARCHIVO: src\data\contracts\ChatDataSource.ts
================================================

export interface SalaRemota {
  id: string;
  producto_id: string;
  cliente_id: string;
  vendedor_id: string;
  creada_en: string;
}

export interface MensajeRemoto {
  id: string;
  sala_id: string;
  autor_id: string;
  texto: string;
  creado_en: string;
}

export interface ChatDataSource {
  obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<SalaRemota[]>;
  obtenerMensajes(salaId: string): Promise<MensajeRemoto[]>;
  insertarMensaje(salaId: string, autorId: string, texto: string): Promise<void>;
  suscribirse(salaId: string, onNuevo: (mensaje: MensajeRemoto) => void): () => void;
}

================================================
📄 ARCHIVO: src\data\mappers\MessageMapper.ts
================================================

import type { ChatRoom } from '../../domain/entities/ChatRoom';
import type { Message } from '../../domain/entities/Message';
import type { MensajeRemoto, SalaRemota } from '../contracts/ChatDataSource';

export function aSala(remota: SalaRemota): ChatRoom {
  return {
    id: remota.id,
    productId: remota.producto_id,
    clienteId: remota.cliente_id,
    vendedorId: remota.vendedor_id,
  };
}

export function aMensaje(remoto: MensajeRemoto): Message {
  return {
    id: remoto.id,
    roomId: remoto.sala_id,
    autorId: remoto.autor_id,
    texto: remoto.texto,
    creadoEn: new Date(remoto.creado_en),
  };
}

================================================
📄 ARCHIVO: src\data\mappers\ProductMapper.ts
================================================

import { Product } from '../../domain/entities/Product';
import { ProductoRemoto } from '../supabase/SupabaseProductoDataSource';

export function aProducto(remoto: ProductoRemoto): Product {
  return {
    id: remoto.id,
    nombre: remoto.nombre,
    categoria: remoto.categoria,
    precio: Number(remoto.precio),
    imagenUrl: remoto.imagen_url ?? undefined,
  };
}

================================================
📄 ARCHIVO: src\data\repositories\AuthRepositoryImpl.ts
================================================

import { AuthRepository } from '../../domain/repositories/AuthRepository';
import { Role, User } from '../../domain/entities/User';
import { SupabaseAuthDataSource, PerfilRemoto } from '../supabase/SupabaseAuthDataSource';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly datasource: SupabaseAuthDataSource) {}

  async iniciarSesion(rol: Role, email: string, password: string): Promise<User> {
    const perfil = await this.datasource.iniciarSesion(email, password);
    return this.aEntidad(perfil);
  }

  async cerrarSesion(): Promise<void> {
    await this.datasource.cerrarSesion();
  }

  async obtenerUsuarioActual(): Promise<User | null> {
    const perfil = await this.datasource.obtenerPerfilActual();
    return perfil ? this.aEntidad(perfil) : null;
  }

  private aEntidad(perfil: PerfilRemoto): User {
    return { id: perfil.id, nombre: perfil.nombre, role: perfil.role };
  }
}

================================================
📄 ARCHIVO: src\data\repositories\ChatRepositoryImpl.ts
================================================

import type { ChatRepository } from '../../domain/repositories/ChatRepository';
import type { ChatRoom } from '../../domain/entities/ChatRoom';
import type { Message } from '../../domain/entities/Message';
import type { ChatDataSource } from '../contracts/ChatDataSource';
import { aMensaje, aSala } from '../mappers/MessageMapper';

export class ChatRepositoryImpl implements ChatRepository {
  constructor(private readonly datasource: ChatDataSource) {}

  async obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom> {
    return aSala(await this.datasource.obtenerOCrearSala(productId, clienteId));
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]> {
    const salas = await this.datasource.obtenerSalasDelVendedor(vendedorId);
    return salas.map(aSala);
  }

  async obtenerMensajes(roomId: string): Promise<Message[]> {
    const mensajes = await this.datasource.obtenerMensajes(roomId);
    return mensajes.map(aMensaje);
  }

  async enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void> {
    await this.datasource.insertarMensaje(roomId, autorId, texto);
  }

  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void {
    return this.datasource.suscribirse(roomId, (remoto) => onMensaje(aMensaje(remoto)));
  }
}

================================================
📄 ARCHIVO: src\data\repositories\ProductRepositoryImpl.ts
================================================

import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { Categoria, Product } from '../../domain/entities/Product';
import { SupabaseProductDataSource } from '../supabase/SupabaseProductoDataSource';
import { aProducto } from '../mappers/ProductMapper';

export class ProductRepositoryImpl implements ProductRepository {
  constructor(private readonly datasource: SupabaseProductDataSource) {}

  async obtenerProductos(categoria?: Categoria): Promise<Product[]> {
    const remotos = await this.datasource.obtenerProductos(categoria);
    return remotos.map(aProducto);
  }

  async obtenerProductoPorId(id: string): Promise<Product> {
    return aProducto(await this.datasource.obtenerProductoPorId(id));
  }
}

================================================
📄 ARCHIVO: src\data\supabase\SupabaseAuthDataSource.ts
================================================

import { supabase } from './SupabaseClient';

export interface PerfilRemoto {
  id: string;
  nombre: string;
  role: 'client' | 'seller';
}

export class SupabaseAuthDataSource {
  async iniciarSesion(email: string, password: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        throw new Error(
          'Supabase rechazó el acceso. Si el correo y la contraseña son correctos, verifica que la URL y la clave configuradas pertenezcan al proyecto donde está registrada la cuenta.',
        );
      }

      throw new Error(`Supabase no pudo iniciar sesión: ${error.message}`);
    }

    if (!data.user) {
      throw new Error('Supabase no devolvió un usuario después del inicio de sesión.');
    }

    return this.obtenerPerfil(data.user.id);
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(`Supabase no pudo cerrar la sesión: ${error.message}`);
    }
  }

  async obtenerPerfilActual(): Promise<PerfilRemoto | null> {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;

    return this.obtenerPerfil(data.user.id);
  }

  private async obtenerPerfil(id: string): Promise<PerfilRemoto> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('id, nombre, role')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new Error('No se encontró el perfil del usuario');
    }

    return data as PerfilRemoto;
  }
}

================================================
📄 ARCHIVO: src\data\supabase\SupabaseChatDataSource.ts
================================================

import { supabase } from './SupabaseClient';
import type { ChatDataSource, MensajeRemoto, SalaRemota } from '../contracts/ChatDataSource';

function errorDeSupabase(operacion: string, error: { code: string; message: string }): Error {
  const ayuda = error.code === '42501'
    ? ' Revisa las políticas RLS de lectura e inserción de la tabla public.salas.'
    : '';

  return new Error(`${operacion} [${error.code}]: ${error.message}.${ayuda}`);
}

export class SupabaseChatDataSource implements ChatDataSource {
  async obtenerOCrearSala(productoId: string, clienteId: string): Promise<SalaRemota> {
    const { data: existente, error: errorBusqueda } = await supabase
      .from('salas')
      .select('*')
      .eq('producto_id', productoId)
      .eq('cliente_id', clienteId)
      .maybeSingle();

    if (errorBusqueda) {
      throw errorDeSupabase('No se pudo consultar la sala existente', errorBusqueda);
    }

    if (existente) return existente as SalaRemota;

    const { data: producto, error: errorProducto } = await supabase
      .from('productos')
      .select('vendedor_id')
      .eq('id', productoId)
      .single();

    if (errorProducto) {
      throw errorDeSupabase('No se pudo obtener el vendedor del producto', errorProducto);
    }
    if (!producto) throw new Error('No se encontró el producto solicitado.');

    const { data, error } = await supabase
      .from('salas')
      .insert({
        producto_id: productoId,
        cliente_id: clienteId,
        vendedor_id: producto.vendedor_id,
      })
      .select()
      .single();

    if (error) {
      throw errorDeSupabase('No se pudo crear la sala', error);
    }
    if (!data) {
      throw new Error('Supabase no devolvió la sala creada.');
    }

    return data as SalaRemota;
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<SalaRemota[]> {
    const { data, error } = await supabase
      .from('salas')
      .select('*')
      .eq('vendedor_id', vendedorId)
      .order('creada_en', { ascending: false });

    if (error) throw new Error('No se pudieron cargar las consultas');
    return (data ?? []) as SalaRemota[];
  }

  async obtenerMensajes(salaId: string): Promise<MensajeRemoto[]> {
    const { data, error } = await supabase
      .from('mensajes')
      .select('*')
      .eq('sala_id', salaId)
      .order('creado_en', { ascending: true });

    if (error) throw new Error('No se pudo cargar la conversación');
    return (data ?? []) as MensajeRemoto[];
  }

  async insertarMensaje(salaId: string, autorId: string, texto: string): Promise<void> {
    const { error } = await supabase
      .from('mensajes')
      .insert({ sala_id: salaId, autor_id: autorId, texto });

    if (error) throw new Error('No se pudo enviar el mensaje');
  }

  suscribirse(salaId: string, onNuevo: (m: MensajeRemoto) => void): () => void {
    const canal = supabase
      .channel(`sala:${salaId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `sala_id=eq.${salaId}`,
        },
        (payload) => onNuevo(payload.new as MensajeRemoto),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }
}

================================================
📄 ARCHIVO: src\data\supabase\SupabaseClient.ts
================================================

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('Faltan las variables de entorno de Supabase');
}

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

================================================
📄 ARCHIVO: src\data\supabase\SupabaseProductoDataSource.ts
================================================

import { supabase } from './SupabaseClient';
import { Categoria } from '../../domain/entities/Product';

export interface ProductoRemoto {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number | string;
  imagen_url: string | null;
}

export class SupabaseProductDataSource {
  async obtenerProductos(categoria?: Categoria): Promise<ProductoRemoto[]> {
    let consulta = supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .order('nombre');

    if (categoria) {
      consulta = consulta.eq('categoria', categoria);
    }

    const { data, error } = await consulta;
    if (error) {
      throw new Error('No se pudo cargar el catálogo');
    }

    return (data ?? []) as ProductoRemoto[];
  }

  async obtenerProductoPorId(id: string): Promise<ProductoRemoto> {
    const { data, error } = await supabase
      .from('productos')
      .select('id, nombre, categoria, precio, imagen_url')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new Error('No se encontró el producto solicitado');
    }

    return data as ProductoRemoto;
  }
}

================================================
📄 ARCHIVO: src\di\container.ts
================================================

import { SupabaseAuthDataSource } from '../data/supabase/SupabaseAuthDataSource';
import { SupabaseChatDataSource } from '../data/supabase/SupabaseChatDataSource';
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

const authDataSource = new SupabaseAuthDataSource();
const chatDataSource = new SupabaseChatDataSource();
const productDataSource = new SupabaseProductDataSource();

const authRepository = new AuthRepositoryImpl(authDataSource);
const chatRepository = new ChatRepositoryImpl(chatDataSource);
const productRepository = new ProductRepositoryImpl(productDataSource);

export const authRepo = authRepository;
export const loginUseCase = new LoginUseCase(authRepository);
export const getOrCreateRoomUseCase = new GetOrCreateRoomUseCase(chatRepository);
export const getMessagesUseCase = new GetMessagesUseCase(chatRepository);
export const getSellerRoomsUseCase = new GetSellerRoomsUseCase(chatRepository);
export const sendMessageUseCase = new SendMessageUseCase(chatRepository);
export const watchMessagesUseCase = new WatchMessageUseCase(chatRepository);
export const getProductUseCase = new GetProductUseCase(productRepository);
export const getProductsUseCase = new GetProductosUseCase(productRepository);

================================================
📄 ARCHIVO: src\domain\entities\ChatRoom.ts
================================================

export interface ChatRoom {
  id: string;
  productId: string;
  clienteId: string;
  vendedorId: string;
}

================================================
📄 ARCHIVO: src\domain\entities\Message.ts
================================================

export interface Message {
  id: string;
  roomId: string;
  autorId: string;
  texto: string;
  creadoEn: Date;
}

================================================
📄 ARCHIVO: src\domain\entities\Product.ts
================================================

export type Categoria =
  | 'laptop'
  | 'smartphone'
  | 'tablet'
  | 'consola'
  | 'monitor'
  | 'teclado'
  | 'mouse'
  | 'audifonos'
  | 'almacenamiento'
  | 'accesorio';

export interface Product {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number;
  imagenUrl?: string;
}

================================================
📄 ARCHIVO: src\domain\entities\User.ts
================================================

export type Role = 'client' | 'seller';

export interface User {
  id: string;
  nombre: string;
  role: Role;
}

================================================
📄 ARCHIVO: src\domain\errors\DomainErrors.ts
================================================

export class MensajeVacioError extends Error {
  constructor() {
    super('El mensaje no puede estar vacío');
    this.name = 'MensajeVacioError';
    Object.setPrototypeOf(this, MensajeVacioError.prototype);
  }
}

export class NoAutorizadoError extends Error {
  constructor() {
    super('No tienes permiso para realizar esta acción');
    this.name = 'NoAutorizadoError';
    Object.setPrototypeOf(this, NoAutorizadoError.prototype);
  }
}

export class ProductoNoEncontradoError extends Error {
  constructor() {
    super('El producto no existe');
    this.name = 'ProductoNoEncontradoError';
    Object.setPrototypeOf(this, ProductoNoEncontradoError.prototype);
  }
}

================================================
📄 ARCHIVO: src\domain\repositories\AuthRepository.ts
================================================

import { Role, User } from '../entities/User';

export interface AuthRepository {
  iniciarSesion(rol: Role, email: string, password: string): Promise<User>;
  cerrarSesion(): Promise<void>;
  obtenerUsuarioActual(): Promise<User | null>;
}

================================================
📄 ARCHIVO: src\domain\repositories\ChatRepository.ts
================================================

import { ChatRoom } from '../entities/ChatRoom';
import { Message } from '../entities/Message';

export interface ChatRepository {
  obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom>;
  obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]>;
  obtenerMensajes(roomId: string): Promise<Message[]>;
  enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void>;
  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void;
}

================================================
📄 ARCHIVO: src\domain\repositories\ProductRepository.ts
================================================

import { Categoria, Product } from '../entities/Product';

export interface ProductRepository {
  obtenerProductos(categoria?: Categoria): Promise<Product[]>;
  obtenerProductoPorId(id: string): Promise<Product>;
}

================================================
📄 ARCHIVO: src\domain\usecases\auth\LoginUseCase.ts
================================================

import { NoAutorizadoError } from '../../errors/DomainErrors';
import { AuthRepository } from '../../repositories/AuthRepository';
import { Role, User } from '../../entities/User';

export class LoginUseCase {
  constructor(private readonly auth: AuthRepository) {}

  async ejecutar(rol: Role, email: string, password: string): Promise<User> {
    const usuario = await this.auth.iniciarSesion(rol, email, password);

    if (usuario.role !== rol) {
      await this.auth.cerrarSesion();
      throw new NoAutorizadoError();
    }

    return usuario;
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\catalog\GetProductosUseCase.ts
================================================

import type { Categoria, Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductosUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(categoria?: Categoria): Promise<Product[]> {
    return this.productos.obtenerProductos(categoria);
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\catalog\GetProductUseCase.ts
================================================

import type { Product } from '../../entities/Product';
import type { ProductRepository } from '../../repositories/ProductRepository';

export class GetProductUseCase {
  constructor(private readonly productos: ProductRepository) {}

  ejecutar(id: string): Promise<Product> {
    return this.productos.obtenerProductoPorId(id);
  }
}


================================================
📄 ARCHIVO: src\domain\usecases\chat\GetMessagesUseCase.ts
================================================

import { ChatRepository } from '../../repositories/ChatRepository';
import { Message } from '../../entities/Message';

export class GetMessagesUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(roomId: string): Promise<Message[]> {
    return this.chat.obtenerMensajes(roomId);
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\chat\GetOrCreateRoomUseCase.ts
================================================

import { NoAutorizadoError } from '../../errors/DomainErrors';
import { ChatRepository } from '../../repositories/ChatRepository';
import { User } from '../../entities/User';
import { ChatRoom } from '../../entities/ChatRoom';

export class GetOrCreateRoomUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(productId: string, cliente: User): Promise<ChatRoom> {
    // Regla de negocio: solo un cliente puede iniciar una consulta
    if (cliente.role !== 'client') {
      throw new NoAutorizadoError();
    }
    return this.chat.obtenerOCrearSala(productId, cliente.id);
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\chat\GetSellerRoomsUseCase.ts
================================================

import { ChatRepository } from '../../repositories/ChatRepository';
import { ChatRoom } from '../../entities/ChatRoom';

export class GetSellerRoomsUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(vendedorId: string): Promise<ChatRoom[]> {
    return this.chat.obtenerSalasDelVendedor(vendedorId);
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\chat\SendMessageUseCase.ts
================================================

import { MensajeVacioError } from '../../errors/DomainErrors';
import { ChatRepository } from '../../repositories/ChatRepository';

export class SendMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  async ejecutar(roomId: string, autorId: string, texto: string): Promise<void> {
    const limpio = texto.trim();

    if (limpio.length === 0) {
      throw new MensajeVacioError();
    }

    await this.chat.enviarMensaje(roomId, autorId, limpio);
  }
}

================================================
📄 ARCHIVO: src\domain\usecases\chat\WatchMessageUseCase.ts
================================================

import type { Message } from '../../entities/Message';
import type { ChatRepository } from '../../repositories/ChatRepository';

export class WatchMessageUseCase {
  constructor(private readonly chat: ChatRepository) {}

  ejecutar(roomId: string, onMensaje: (mensaje: Message) => void): () => void {
    return this.chat.suscribirseAMensajes(roomId, onMensaje);
  }
}

================================================
📄 ARCHIVO: src\presentation\components\catalog\ProductCard.tsx
================================================

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../../../domain/entities/Product';
import { colors } from '../../theme/colors';

interface Props {
  producto: Product;
  onPress: (producto: Product) => void;
  deshabilitada?: boolean;
}

export function ProductCard({ producto, onPress, deshabilitada = false }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.tarjeta,
        pressed && styles.presionada,
        deshabilitada && styles.deshabilitada,
      ]}
      onPress={() => onPress(producto)}
      disabled={deshabilitada}
    >
      <View style={styles.imagen}>
        <Text style={styles.inicial}>{producto.nombre.charAt(0)}</Text>
      </View>
      <Text style={styles.nombre} numberOfLines={2}>{producto.nombre}</Text>
      <Text style={styles.categoria}>{producto.categoria}</Text>
      <Text style={styles.precio}>${producto.precio.toFixed(2)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1,
    margin: 6,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.acento,
  },
  presionada: { opacity: 0.8 },
  deshabilitada: { opacity: 0.5 },
  imagen: {
    height: 90,
    borderRadius: 12,
    backgroundColor: colors.fondo,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  inicial: { color: colors.acento, fontSize: 32, fontWeight: '800' },
  nombre: { color: colors.texto, fontWeight: '700', fontSize: 14 },
  categoria: { color: colors.muted, fontSize: 12, marginTop: 2 },
  precio: { color: colors.acento, fontWeight: '700', marginTop: 6 },
});

================================================
📄 ARCHIVO: src\presentation\components\chat\ChatInputBar.tsx
================================================

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  onEnviar: (texto: string) => void;
}

export function ChatInputBar({ onEnviar }: Props) {
  const [texto, setTexto] = useState('');
  const puedeEnviar = texto.trim().length > 0;

  function enviar() {
    if (!puedeEnviar) return;
    onEnviar(texto);
    setTexto('');
  }

  return (
    <View style={styles.contenedor}>
      <TextInput
        style={styles.input}
        placeholder="Escribe tu pregunta..."
        placeholderTextColor={colors.muted}
        value={texto}
        onChangeText={setTexto}
        multiline
      />
      <Pressable
        style={[styles.boton, !puedeEnviar && styles.deshabilitado]}
        onPress={enviar}
        disabled={!puedeEnviar}
      >
        <Text style={styles.textoBoton}>Enviar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.superficie,
    backgroundColor: colors.fondo,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.superficie,
    color: colors.texto,
  },
  boton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.acento,
  },
  deshabilitado: { opacity: 0.4 },
  textoBoton: { color: colors.fondo, fontWeight: '700' },
});

================================================
📄 ARCHIVO: src\presentation\components\chat\MessageBuble.tsx
================================================

import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  texto: string;
  propio: boolean;
  hora: string;
}

export function MessageBubble({ texto, propio, hora }: Props) {
  return (
    <View style={[styles.fila, propio ? styles.filaPropia : styles.filaAjena]}>
      <View style={[styles.burbuja, propio ? styles.propia : styles.ajena]}>
        <Text style={styles.texto}>{texto}</Text>
        <Text style={styles.hora}>{hora}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { paddingHorizontal: 12, marginVertical: 4, flexDirection: 'row' },
  filaPropia: { justifyContent: 'flex-end' },
  filaAjena: { justifyContent: 'flex-start' },
  burbuja: { maxWidth: '78%', padding: 12, borderRadius: 16 },
  propia: { backgroundColor: colors.acento },
  ajena: { backgroundColor: colors.superficie, borderWidth: 1, borderColor: colors.acento },
  texto: { color: colors.texto, fontSize: 15 },
  hora: { color: colors.muted, fontSize: 11, marginTop: 4, alignSelf: 'flex-end' },
});

================================================
📄 ARCHIVO: src\presentation\components\chat\PinnedProductBanner.tsx
================================================

import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';

interface Props {
  nombre: string;
  precio: number;
}

export function PinnedProductBanner({ nombre, precio }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>Consultando sobre</Text>
      <Text style={styles.nombre} numberOfLines={1}>{nombre}</Text>
      <Text style={styles.precio}>${precio.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.acento,
    backgroundColor: colors.superficie,
  },
  etiqueta: { color: colors.muted, fontSize: 12 },
  nombre: { color: colors.texto, fontSize: 16, fontWeight: '700' },
  precio: { color: colors.acento, fontSize: 14 },
});

================================================
📄 ARCHIVO: src\presentation\components\common\LogoutButton.tsx
================================================

import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { colors } from '../../theme/colors';

interface Props {
  cerrarSesion: () => Promise<void>;
  deshabilitado?: boolean;
}

export function LogoutButton({ cerrarSesion, deshabilitado = false }: Props) {
  async function salir() {
    try {
      await cerrarSesion();
      router.replace('/(auth)/Login');
    } catch (e) {
      Alert.alert(
        'No se pudo cerrar sesión',
        e instanceof Error ? e.message : 'Intenta nuevamente.',
      );
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Cerrar sesión"
      style={[styles.boton, deshabilitado && styles.deshabilitado]}
      onPress={() => void salir()}
      disabled={deshabilitado}
    >
      <Text style={styles.texto}>Cerrar sesión</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.rosa,
  },
  deshabilitado: { opacity: 0.5 },
  texto: { color: colors.texto, fontSize: 13, fontWeight: '600' },
});


================================================
📄 ARCHIVO: src\presentation\components\common\RoleCombobox.tsx
================================================

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Role } from '../../../domain/entities/User';
import { colors } from '../../theme/colors';

const OPCIONES: { valor: Role; etiqueta: string }[] = [
  { valor: 'client', etiqueta: 'Cliente' },
  { valor: 'seller', etiqueta: 'Vendedor' },
];

interface Props {
  valor: Role;
  onChange: (rol: Role) => void;
}

export function RoleCombobox({ valor, onChange }: Props) {
  const [abierto, setAbierto] = useState(false);
  const seleccionada = OPCIONES.find((o) => o.valor === valor)!;

  return (
    <View style={styles.contenedor}>
      <Pressable style={styles.cabecera} onPress={() => setAbierto(!abierto)}>
        <Text style={styles.texto}>{seleccionada.etiqueta}</Text>
        <Text style={styles.flecha}>{abierto ? '▲' : '▼'}</Text>
      </Pressable>

      {abierto && (
        <View style={styles.lista}>
          {OPCIONES.map((opcion) => (
            <Pressable
              key={opcion.valor}
              style={styles.opcion}
              onPress={() => {
                onChange(opcion.valor);
                setAbierto(false);
              }}
            >
              <Text style={[styles.texto, opcion.valor === valor && styles.activa]}>
                {opcion.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { width: '100%', zIndex: 10 },
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.acento,
    backgroundColor: colors.superficie,
  },
  lista: {
    marginTop: 6,
    borderRadius: 12,
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.acento,
    overflow: 'hidden',
  },
  opcion: { padding: 14 },
  texto: { color: colors.texto, fontSize: 16 },
  flecha: { color: colors.acento },
  activa: { color: colors.acento, fontWeight: '700' },
});

================================================
📄 ARCHIVO: src\presentation\hooks\useAuth.ts
================================================

import { useCallback, useEffect, useState } from 'react';
import { Role, User } from '../../domain/entities/User';
import { loginUseCase, authRepo } from '../../di/container';

export function useAuth() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    async function cargarUsuario() {
      try {
        const usuarioActual = await authRepo.obtenerUsuarioActual();
        if (activo) setUsuario(usuarioActual);
      } catch (e) {
        if (activo) {
          setError(e instanceof Error ? e.message : 'Error desconocido');
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    void cargarUsuario();
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (rol: Role, email: string, password: string) => {
    setCargando(true);
    setError(null);
    try {
      const user = await loginUseCase.ejecutar(rol, email, password);
      setUsuario(user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setCargando(false);
    }
  }, []);

  const cerrarSesion = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      await authRepo.cerrarSesion();
      setUsuario(null);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : 'Error desconocido';
      setError(mensaje);
      throw e instanceof Error ? e : new Error(mensaje);
    } finally {
      setCargando(false);
    }
  }, []);

  return { usuario, cargando, error, iniciarSesion, cerrarSesion };
}

================================================
📄 ARCHIVO: src\presentation\hooks\useCatalog.ts
================================================

import { useCallback, useEffect, useState } from 'react';
import { Categoria, Product } from '../../domain/entities/Product';
import { getProductsUseCase } from '../../di/container';

export function useCatalog() {
  const [productos, setProductos] = useState<Product[]>([]);
  const [categoria, setCategoria] = useState<Categoria | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [numeroDeIntento, setNumeroDeIntento] = useState(0);
  const obtenerProductos = useCallback(
    (cat?: Categoria) => getProductsUseCase.ejecutar(cat),
    [],
  );

  useEffect(() => {
    let activo = true;

    obtenerProductos(categoria)
      .then((resultado) => {
        if (activo) setProductos(resultado);
      })
      .catch((e: unknown) => {
        if (activo) {
          setError(e instanceof Error ? e.message : 'Error desconocido');
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [categoria, numeroDeIntento, obtenerProductos]);

  const seleccionarCategoria = useCallback((nuevaCategoria?: Categoria) => {
    if (nuevaCategoria === categoria) return;
    setCargando(true);
    setError(null);
    setCategoria(nuevaCategoria);
  }, [categoria]);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setNumeroDeIntento((intento) => intento + 1);
  }, []);

  return {
    productos,
    categoria,
    cargando,
    error,
    seleccionarCategoria,
    reintentar,
  };
}

================================================
📄 ARCHIVO: src\presentation\hooks\useChatRoom.ts
================================================

import { useEffect, useState } from 'react';
import { Message } from '../../domain/entities/Message';
import { getMessagesUseCase, watchMessagesUseCase, sendMessageUseCase } from '../../di/container';

export function useChatRoom(roomId: string, autorId: string) {
  const [mensajes, setMensajes] = useState<Message[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    // 1. Suscribirse primero, para no perder mensajes que lleguen durante la carga
    const cancelar = watchMessagesUseCase.ejecutar(roomId, (nuevo) => {
      if (!activo) return;
      setMensajes((previos) =>
        previos.some((m) => m.id === nuevo.id) ? previos : [...previos, nuevo],
      );
    });

    // 2. Luego cargar el historial
    getMessagesUseCase
      .ejecutar(roomId)
      .then((historial) => {
        if (!activo) return;
        setMensajes((previos) => {
          const ids = new Set(historial.map((m) => m.id));
          return [...historial, ...previos.filter((m) => !ids.has(m.id))];
        });
      })
      .catch((e) => activo && setError(e instanceof Error ? e.message : 'Error'))
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
      cancelar();
    };
  }, [roomId]);

  async function enviar(texto: string) {
    try {
      await sendMessageUseCase.ejecutar(roomId, autorId, texto);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar');
    }
  }

  return { mensajes, cargando, error, enviar };
}

================================================
📄 ARCHIVO: src\presentation\hooks\useInbox.ts
================================================

import { useCallback, useEffect, useState } from 'react';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { Product } from '../../domain/entities/Product';
import { getSellerRoomsUseCase, getProductsUseCase } from '../../di/container';

export function useInbox(vendedorId: string) {
  const [salas, setSalas] = useState<ChatRoom[]>([]);
  const [productos, setProductos] = useState<Map<string, Product>>(new Map());
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [numeroDeIntento, setNumeroDeIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    Promise.all([
        getSellerRoomsUseCase.ejecutar(vendedorId),
        getProductsUseCase.ejecutar(),
      ])
      .then(([salasCargadas, productosCargados]) => {
        if (!activo) return;
        setSalas(salasCargadas);
        setProductos(new Map(productosCargados.map((producto) => [producto.id, producto])));
      })
      .catch((e: unknown) => {
        if (activo) setError(e instanceof Error ? e.message : 'Error desconocido');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [vendedorId, numeroDeIntento]);

  const reintentar = useCallback(() => {
    setCargando(true);
    setError(null);
    setNumeroDeIntento((intento) => intento + 1);
  }, []);

  return { salas, productos, cargando, error, reintentar };
}

================================================
📄 ARCHIVO: src\presentation\theme\colors.ts
================================================

export const colors = {
  fondo: '#0B1020',
  superficie: '#151D33',
  texto: '#F7F8FC',
  muted: '#A8B0C7',
  acento: '#6C63FF',
  rosa: '#FF5C93',
} as const;


================================================
📄 ARCHIVO: tests\fakes\FakeChatRepository.ts
================================================

import { ChatRepository } from '../../src/domain/repositories/ChatRepository';
import { ChatRoom } from '../../src/domain/entities/ChatRoom';
import { Message } from '../../src/domain/entities/Message';

export class FakeChatRepository implements ChatRepository {
  enviados: { roomId: string; autorId: string; texto: string }[] = [];
  mensajes: Message[] = [];

  async enviarMensaje(roomId: string, autorId: string, texto: string): Promise<void> {
    this.enviados.push({ roomId, autorId, texto });
  }

  async obtenerOCrearSala(productId: string, clienteId: string): Promise<ChatRoom> {
    throw new Error('No usado en esta prueba');
  }

  async obtenerSalasDelVendedor(vendedorId: string): Promise<ChatRoom[]> {
    throw new Error('No usado en esta prueba');
  }

  async obtenerMensajes(roomId: string): Promise<Message[]> {
    return this.mensajes.filter((mensaje) => mensaje.roomId === roomId);
  }

  suscribirseAMensajes(roomId: string, onMensaje: (m: Message) => void): () => void {
    throw new Error('No usado en esta prueba');
  }
}

================================================
📄 ARCHIVO: tests\mappers\ProductMapper.test.ts
================================================

import { aProducto } from '../../src/data/mappers/ProductMapper';

describe('aProducto', () => {
  it('convierte el precio de texto a número', () => {
    const producto = aProducto({
      id: '1',
      nombre: 'Mouse',
      categoria: 'mouse',
      precio: '59.99',
      imagen_url: null,
    });

    expect(producto.precio).toBe(59.99);
  });

  it('convierte imagen_url nula en undefined', () => {
    const producto = aProducto({
      id: '1',
      nombre: 'Mouse',
      categoria: 'mouse',
      precio: 59.99,
      imagen_url: null,
    });

    expect(producto.imagenUrl).toBeUndefined();
  });
}); 

================================================
📄 ARCHIVO: tests\usecases\SendMessageUseCase.test.ts
================================================

import { SendMessageUseCase } from '../../src/domain/usecases/chat/SendMessageUseCase';
import { MensajeVacioError } from '../../src/domain/errors/DomainErrors';
import { FakeChatRepository } from '../fakes/FakeChatRepository';

describe('SendMessageUseCase', () => {
  it('rechaza un mensaje formado solo por espacios', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await expect(caso.ejecutar('sala-1', 'cliente-1', '   '))
      .rejects.toBeInstanceOf(MensajeVacioError);

    expect(repo.enviados).toHaveLength(0);
  });

  it('envía el mensaje sin espacios sobrantes', async () => {
    const repo = new FakeChatRepository();
    const caso = new SendMessageUseCase(repo);

    await caso.ejecutar('sala-1', 'cliente-1', '  ¿Tiene garantía?  ');

    expect(repo.enviados).toEqual([
      { roomId: 'sala-1', autorId: 'cliente-1', texto: '¿Tiene garantía?' },
    ]);
  });
});

================================================
📄 ARCHIVO: tsconfig.json
================================================

{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "types": [
      "jest"
    ],
    "paths": {
      "@/*": [
        "./src/*"
      ],
      "@/assets/*": [
        "./assets/*"
      ]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts"
  ]
}
