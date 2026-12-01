import { Account, Client, Functions } from 'react-native-appwrite';

const endpoint = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

if (!endpoint || !projectId) {
  throw new Error('Falta configurar el endpoint o el Project ID público de Appwrite.');
}

export const appwriteClient = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setPlatform('com.maiguajairo.technologystorechat');

export const appwriteAccount = new Account(appwriteClient);
export const appwriteFunctions = new Functions(appwriteClient);