import { Account, Client, Functions, TablesDB } from 'react-native-appwrite';

const endpoint = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const configuredAuthBridgeFunctionId =
  process.env.EXPO_PUBLIC_APPWRITE_AUTH_FUNCTION_ID;

if (!endpoint || !projectId || !configuredAuthBridgeFunctionId) {
  throw new Error(
    'Falta configurar el endpoint, el Project ID o el Function ID público de Appwrite.',
  );
}

export const authBridgeFunctionId: string = configuredAuthBridgeFunctionId;

export const appwriteClient = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setPlatform('com.maiguajairo.technologystorechat');

export const appwriteAccount = new Account(appwriteClient);
export const appwriteFunctions = new Functions(appwriteClient);
export const appwriteTablesDB = new TablesDB(appwriteClient);