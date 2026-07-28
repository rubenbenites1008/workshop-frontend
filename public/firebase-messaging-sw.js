/* eslint-disable no-undef */
// Este archivo se sirve TAL CUAL (no pasa por Vite), por eso el config va
// hardcodeado en vez de usar import.meta.env. Son keys públicas de Firebase
// (no secretas — se protegen por dominio autorizado en Firebase Console),
// así que es seguro tenerlas acá. Reemplaza los valores con los de tu
// proyecto de Firebase antes de desplegar (deben coincidir con src/firebase.ts).

importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

const messaging = firebase.messaging();

// ── Push recibido con la app en segundo plano / cerrada ──────────────────────
messaging.onBackgroundMessage((payload) => {
  const titulo = payload.notification?.title ?? 'CreArte';
  const opciones = {
    body: payload.notification?.body ?? '',
    icon: '/icons/pwa-192x192.png',
    badge: '/icons/pwa-192x192.png',
    data: payload.data ?? {},
  };
  self.registration.showNotification(titulo, opciones);
});

// ── Click en la notificación → deep-link a la clase o al historial ───────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const { referenciaTipo, referenciaId } = event.notification.data || {};
  let destino = '/mis-clases';
  if (referenciaTipo === 'CLASE' && referenciaId) {
    destino = `/clases/${referenciaId}`;
  } else if (referenciaTipo === 'COMPRA') {
    destino = '/perfil';
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(destino);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(destino);
      }
    })
  );
});