import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

let cachedDb: Database | null | undefined;

export function isFirebaseConfigured(): boolean {
  const mode = import.meta.env.VITE_APP_SYNC_MODE;
  if (mode === 'local') return false;

  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const dbUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

  return Boolean(apiKey && dbUrl && projectId);
}

export function getFirebaseDatabase(): Database | null {
  if (cachedDb !== undefined) return cachedDb;

  if (!isFirebaseConfigured()) {
    cachedDb = null;
    return null;
  }

  try {
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
    const app: FirebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    cachedDb = getDatabase(app);
    return cachedDb;
  } catch {
    cachedDb = null;
    return null;
  }
}
