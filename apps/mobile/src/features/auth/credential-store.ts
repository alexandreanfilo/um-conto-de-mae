import { Platform } from 'react-native';

let webAccessToken: string | null = null;

export async function saveAccessToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webAccessToken = token;
    return;
  }

  const secureStore = await import('expo-secure-store');
  await secureStore.setItemAsync('adultAccessToken', token);
}

export async function readAccessToken(): Promise<string | null> {
  if (Platform.OS === 'web') return webAccessToken;

  const secureStore = await import('expo-secure-store');
  return secureStore.getItemAsync('adultAccessToken');
}
