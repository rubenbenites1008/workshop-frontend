import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, isSupported, type Messaging } from 'firebase/messaging';

// Estas keys son públicas por diseño (Firebase las protege por dominio/Security
// Rules, no por secreto) — por eso es seguro que vivan en el bundle del cliente.
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined;

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * Devuelve la instancia de Messaging, o null si el navegador no soporta
 * Web Push (ej. Safari < 16.4 sin PWA instalada, o navegadores muy viejos).
 */
export async function getFirebaseMessaging(): Promise<Messaging | null> {
  const soportado = await isSupported().catch(() => false);
  if (!soportado) return null;
  return getMessaging(firebaseApp);
}