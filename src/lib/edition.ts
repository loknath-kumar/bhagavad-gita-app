import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { isEdition, setEdition, type Edition } from './content';

/**
 * First launch: download the edition from the API and save it on the device.
 * Later launches: load the saved copy instantly (works offline), then quietly ask the API
 * whether a newer edition exists (ETag) and save it for next time.
 */

export const API_URL: string =
  process.env.EXPO_PUBLIC_API_URL ??
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://10.0.2.2:8080';

const FILE_NAME = 'edition.json';
const WEB_KEY = 'gita-edition';

type Cached = { etag?: string; edition: Edition };

const storage = {
  async read(): Promise<Cached | undefined> {
    try {
      const raw = Platform.OS === 'web' ? globalThis.localStorage?.getItem(WEB_KEY) : await readFile();
      if (!raw) return undefined;
      const parsed = JSON.parse(raw) as Cached;
      return isEdition(parsed.edition) ? parsed : undefined;
    } catch {
      return undefined;
    }
  },
  async write(value: Cached) {
    const raw = JSON.stringify(value);
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(WEB_KEY, raw);
    else await new File(Paths.document, FILE_NAME).write(raw);
  },
};

async function readFile(): Promise<string | undefined> {
  const file = new File(Paths.document, FILE_NAME);
  return file.exists ? file.text() : undefined;
}

async function download(etag?: string): Promise<Cached | 'not-modified'> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${API_URL}/api/v1/edition`, {
      headers: etag ? { 'If-None-Match': etag } : {},
      signal: controller.signal,
    });
    if (res.status === 304) return 'not-modified';
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    const edition: unknown = await res.json();
    if (!isEdition(edition)) throw new Error('The server sent incomplete content');
    return { etag: res.headers.get('ETag') ?? undefined, edition };
  } finally {
    clearTimeout(timer);
  }
}

type EditionState = {
  status: 'loading' | 'ready' | 'error';
  error?: string;
  load: () => Promise<void>;
};

export const useEdition = create<EditionState>()((set) => ({
  status: 'loading',
  load: async () => {
    set({ status: 'loading', error: undefined });
    const cached = await storage.read();
    if (cached) {
      setEdition(cached.edition);
      set({ status: 'ready' });
      // Refresh in the background; failures are fine, the saved copy keeps working.
      download(cached.etag)
        .then((fresh) => (fresh === 'not-modified' ? undefined : storage.write(fresh)))
        .catch(() => undefined);
      return;
    }
    try {
      const fresh = await download();
      if (fresh === 'not-modified') throw new Error('Unexpected response');
      await storage.write(fresh);
      setEdition(fresh.edition);
      set({ status: 'ready' });
    } catch (e) {
      set({ status: 'error', error: e instanceof Error ? e.message : String(e) });
    }
  },
}));
