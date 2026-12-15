import { onValue, ref, set } from 'firebase/database';
import type { LumbungSnapshot } from '../types/domain';
import { getFirebaseDatabase } from './firebaseClient';

export type SyncMode = 'firebase' | 'local';

export interface SyncTransport {
  readonly mode: SyncMode;
  subscribe(onChange: (snapshot: LumbungSnapshot) => void): () => void;
  publish(snapshot: LumbungSnapshot): Promise<void>;
  loadInitial(fallbackSeed: () => LumbungSnapshot): Promise<LumbungSnapshot>;
}

const STORAGE_KEY = 'lumbung-delta:snapshot:v1';
const CHANNEL_NAME = 'lumbung-delta-sync';

function isValidSnapshot(candidate: unknown): candidate is LumbungSnapshot {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.version === 'number' &&
    typeof obj.batches === 'object' &&
    obj.batches !== null &&
    typeof obj.impactStats === 'object' &&
    obj.impactStats !== null
  );
}

export class LocalBroadcastTransport implements SyncTransport {
  readonly mode: SyncMode = 'local';
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
    }
  }

  async loadInitial(fallbackSeed: () => LumbungSnapshot): Promise<LumbungSnapshot> {
    if (typeof window === 'undefined') return fallbackSeed();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidSnapshot(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Abaikan JSON rusak dan buat ulang dari seed segar
    }
    const seed = fallbackSeed();
    await this.publish(seed);
    return seed;
  }

  subscribe(onChange: (snapshot: LumbungSnapshot) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (isValidSnapshot(parsed)) onChange(parsed);
        } catch {
          // Abaikan
        }
      }
    };

    const handleChannel = (e: MessageEvent) => {
      if (isValidSnapshot(e.data)) {
        onChange(e.data);
      }
    };

    window.addEventListener('storage', handleStorage);
    this.channel?.addEventListener('message', handleChannel);

    return () => {
      window.removeEventListener('storage', handleStorage);
      this.channel?.removeEventListener('message', handleChannel);
    };
  }

  async publish(snapshot: LumbungSnapshot): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      this.channel?.postMessage(snapshot);
    } catch {
      // Quota exceeded atau private mode — state tetap berjalan di memori
    }
  }
}

export class FirebaseRtdbTransport implements SyncTransport {
  readonly mode: SyncMode = 'firebase';
  private localFallback = new LocalBroadcastTransport();

  private getDbRef() {
    const db = getFirebaseDatabase();
    return db ? ref(db, 'lumbungDelta') : null;
  }

  async loadInitial(fallbackSeed: () => LumbungSnapshot): Promise<LumbungSnapshot> {
    const dbRef = this.getDbRef();
    if (!dbRef) return this.localFallback.loadInitial(fallbackSeed);

    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(async () => {
        if (!settled) {
          settled = true;
          resolve(await this.localFallback.loadInitial(fallbackSeed));
        }
      }, 3500);

      onValue(
        dbRef,
        async (snap) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          const val = snap.val();
          if (isValidSnapshot(val)) {
            resolve(val);
          } else {
            const seed = fallbackSeed();
            await this.publish(seed);
            resolve(seed);
          }
        },
        async () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(await this.localFallback.loadInitial(fallbackSeed));
        },
        { onlyOnce: true }
      );
    });
  }

  subscribe(onChange: (snapshot: LumbungSnapshot) => void): () => void {
    const dbRef = this.getDbRef();
    if (!dbRef) return this.localFallback.subscribe(onChange);

    return onValue(dbRef, (snap) => {
      const val = snap.val();
      if (isValidSnapshot(val)) {
        onChange(val);
      }
    });
  }

  async publish(snapshot: LumbungSnapshot): Promise<void> {
    await this.localFallback.publish(snapshot);
    const dbRef = this.getDbRef();
    if (!dbRef) return;
    try {
      await set(dbRef, snapshot);
    } catch {
      // Fallback lokal tetap menyimpan perubahan agar aksi tidak hilang
    }
  }
}

export function createSyncTransport(): SyncTransport {
  const db = getFirebaseDatabase();
  if (db) {
    return new FirebaseRtdbTransport();
  }
  return new LocalBroadcastTransport();
}
