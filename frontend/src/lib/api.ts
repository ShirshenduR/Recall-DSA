import axios from 'axios';
import { load } from '@tauri-apps/plugin-store';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Lazily initialise the store the first time it is needed
let _store: Awaited<ReturnType<typeof load>> | null = null;

async function getStore() {
  if (!_store) {
    _store = await load('auth.dat', { autoSave: true });
  }
  return _store;
}

export async function storeGet<T>(key: string): Promise<T | null> {
  try {
    const store = await getStore();
    const val = await store.get<T>(key);
    return val ?? null;
  } catch (e) {
    console.warn("Store read warning:", e);
    return null;
  }
}

export async function storeSet(key: string, value: unknown): Promise<void> {
  try {
    const store = await getStore();
    await store.set(key, value);
  } catch (e) {
    console.warn("Store write warning:", e);
  }
}

export async function storeDelete(key: string): Promise<void> {
  try {
    const store = await getStore();
    await store.delete(key);
  } catch (e) {
    console.warn("Store delete warning:", e);
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request automatically
api.interceptors.request.use(
  async (config) => {
    try {
      const session = await storeGet<{ access_token: string }>('session');
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`;
      }
    } catch (e) {
      console.error('Error fetching token from store', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
