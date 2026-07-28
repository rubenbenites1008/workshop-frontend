import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { onMessage, getToken, deleteToken } from 'firebase/messaging';

import { getFirebaseMessaging, VAPID_KEY } from '@/firebase';
import { notificacionesApi } from '@/api/notificacionesApi';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/providers/ToastProvider';

const STORAGE_KEY_TOKEN = 'push_fcm_token';

type PermisoPush = 'unsupported' | 'default' | 'granted' | 'denied';

function leerPermisoActual(): PermisoPush {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission as PermisoPush;
}

export function usePushNotifications() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [permiso, setPermiso] = useState<PermisoPush>(leerPermisoActual);

  const registrarMutation = useMutation({
    mutationFn: (token: string) => notificacionesApi.registrarPush(token, 'WEB'),
  });

  const eliminarMutation = useMutation({
    mutationFn: (token: string) => notificacionesApi.eliminarPush(token),
  });

  /** Pide permiso al navegador, obtiene el token FCM y lo registra en el backend. */
  const activar = useCallback(async () => {
    if (permiso === 'unsupported') {
      toast.error('Tu navegador no soporta notificaciones push.');
      return;
    }

    try {
      const resultado = await Notification.requestPermission();
      setPermiso(resultado as PermisoPush);

      if (resultado !== 'granted') return;

      const messaging = await getFirebaseMessaging();
      if (!messaging || !VAPID_KEY) {
        toast.error('No se pudo activar las notificaciones en este momento.');
        return;
      }

      const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      const token = await getToken(messaging, {
        vapidKey: VAPID_KEY,
        serviceWorkerRegistration: registration,
      });

      if (!token) {
        toast.error('No se pudo obtener el token de notificaciones.');
        return;
      }

      await registrarMutation.mutateAsync(token);
      localStorage.setItem(STORAGE_KEY_TOKEN, token);
      toast.success('Notificaciones activadas.');
    } catch {
      toast.error('No se pudieron activar las notificaciones. Intenta de nuevo.');
    }
  }, [permiso, registrarMutation]);

  /** Da de baja el token actual, tanto en FCM como en el backend. */
  const desactivar = useCallback(async () => {
    const tokenGuardado = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (!tokenGuardado) return;

    try {
      const messaging = await getFirebaseMessaging();
      if (messaging) await deleteToken(messaging).catch(() => undefined);
      await eliminarMutation.mutateAsync(tokenGuardado);
    } finally {
      localStorage.removeItem(STORAGE_KEY_TOKEN);
      toast.success('Notificaciones desactivadas.');
    }
  }, [eliminarMutation]);

  // ── Push en primer plano (app abierta) ────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || permiso !== 'granted') return;

    let unsubscribe: (() => void) | undefined;

    getFirebaseMessaging().then((messaging) => {
      if (!messaging) return;
      unsubscribe = onMessage(messaging, (payload) => {
        const titulo = payload.notification?.title ?? 'CreArte';
        const cuerpo = payload.notification?.body;
        const { referenciaTipo, referenciaId } = payload.data ?? {};

        toast.info(titulo, {
          description: cuerpo,
          action: referenciaId
            ? {
                label: 'Ver',
                onClick: () => {
                  if (referenciaTipo === 'CLASE') navigate(`/clases/${referenciaId}`);
                  else navigate('/perfil');
                },
              }
            : undefined,
        });
      });
    });

    return () => unsubscribe?.();
  }, [isAuthenticated, permiso, navigate]);

  return {
    permiso,
    puedeOfrecerActivacion: isAuthenticated && permiso === 'default',
    activar,
    desactivar,
    activando: registrarMutation.isPending,
  };
}