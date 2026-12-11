import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/react';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// The auth and api services of the project's own backend. They live here and not in
// app.json: everything under `expo.extra` is a native input, so a URL there would cost
// this app the shared pre-built binary and a full native rebuild.
export const AUTH_URL = 'https://auth-c4afb9cd-48d9-4a3f-b53c-4cab2d6334f1-dev.api.newlyapp.com';
export const API_URL = 'https://api-c4afb9cd-48d9-4a3f-b53c-4cab2d6334f1-dev.api.newlyapp.com';

export const APP_SCHEME: string = [Constants.expoConfig?.scheme].flat()[0] ?? 'expobase';

export const BEARER_TOKEN_KEY = 'expobase_bearer_token';
export const SESSION_TOKEN_KEY = 'expobase_session_token';

// SecureStore can refuse to store anything at all (an iOS build without the keychain
// entitlement throws on every write). Falling back to memory keeps sign-in working for
// the session instead of red-boxing.
const memoryStore = new Map<string, string>();

const nativeStorage = {
  getItem: (key: string): string | null => {
    try {
      const value = SecureStore.getItem(key);
      if (value != null) return value;
    } catch {}
    return memoryStore.get(key) ?? null;
  },
  getItemAsync: async (key: string): Promise<string | null> => nativeStorage.getItem(key),
  setItem: (key: string, value: string): void => {
    try {
      SecureStore.setItem(key, value);
      memoryStore.delete(key);
    } catch {
      memoryStore.set(key, value);
    }
  },
  setItemAsync: async (key: string, value: string): Promise<void> => nativeStorage.setItem(key, value),
  deleteItem: async (key: string) => {
    memoryStore.delete(key);
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {}
  },
};

const webStorage = {
  getItem: (key: string): string | null => localStorage.getItem(key),
  getItemAsync: async (key: string): Promise<string | null> => localStorage.getItem(key),
  setItem: (key: string, value: string): void => localStorage.setItem(key, value),
  setItemAsync: async (key: string, value: string): Promise<void> => localStorage.setItem(key, value),
  deleteItem: async (key: string) => localStorage.removeItem(key),
};

export const tokenStorage = Platform.OS === 'web' ? webStorage : nativeStorage;

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
  plugins: [
    expoClient({
      scheme: APP_SCHEME,
      storagePrefix: 'expobase',
      storage: tokenStorage,
    }),
  ],
  fetchOptions: {
    // The api-service verifies the JWT Better Auth attaches as `set-auth-jwt`; the
    // session token in the body is an opaque id and 401s every API call.
    onSuccess: async (ctx: { response: Response }) => {
      const jwt = ctx.response.headers.get('set-auth-jwt');
      if (jwt) tokenStorage.setItem(BEARER_TOKEN_KEY, jwt);
      const sessionToken = ctx.response.headers.get('set-auth-token');
      if (sessionToken && Platform.OS === 'web') tokenStorage.setItem(SESSION_TOKEN_KEY, sessionToken);
    },
    ...(Platform.OS === 'web' && {
      credentials: 'include' as const,
    }),
  },
});

export async function clearAuthTokens() {
  await tokenStorage.deleteItem(BEARER_TOKEN_KEY);
  await tokenStorage.deleteItem(SESSION_TOKEN_KEY);
}
