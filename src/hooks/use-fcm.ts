
'use client';

import { useEffect, useCallback, useState } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { app, db } from '@/lib/firebase';
import { useToast } from './use-toast';
import { useAuth } from '@/contexts/auth-provider';
import { doc, setDoc } from 'firebase/firestore';

export type NotificationPermission = 'default' | 'granted' | 'denied';

export const useFcm = () => {
    const { toast } = useToast();
    const { user } = useAuth();
    const [permission, setPermission] = useState<NotificationPermission>('default');

    // Função para verificar e atualizar o status da permissão
    const checkPermission = useCallback(() => {
        if (typeof window !== 'undefined') {
            // Se a interface Android existir, use-a para obter o status real
            if (window.Android && typeof window.Android.isNotificationEnabled === 'function') {
                try {
                    const isEnabled = window.Android.isNotificationEnabled();
                    const newPermission = isEnabled === 'true' ? 'granted' : 'denied';
                    console.log(`Status da notificação vindo do Android: ${isEnabled}. Mapeado para: ${newPermission}`);
                    setPermission(newPermission);
                } catch (e) {
                    console.error("Erro ao chamar a interface nativa Android.isNotificationEnabled()", e);
                    // Fallback para o método web se a chamada nativa falhar
                    if ('Notification' in window) {
                       setPermission(Notification.permission);
                    }
                }
            } else if ('Notification' in window) {
                // Fallback para o método web padrão
                setPermission(Notification.permission);
            }
        }
    }, []);

    // Efeito para verificar a permissão ao carregar o hook e escutar por mudanças
    useEffect(() => {
        // Verifica o status inicial
        checkPermission();
        
        // Adiciona o listener para o evento personalizado do Android
        window.addEventListener('androidPermissionChanged', checkPermission);
        
        // Adiciona um listener para a visibilidade da página (útil em navegadores web)
        document.addEventListener('visibilitychange', checkPermission);

        return () => {
            window.removeEventListener('androidPermissionChanged', checkPermission);
            document.removeEventListener('visibilitychange', checkPermission);
        };
    }, [checkPermission]);


    // Callback to explicitly request permission
    const requestPermission = useCallback(async () => {
        if (typeof window === 'undefined' || !app || !user || !('Notification' in window)) {
            return false;
        }

        const messaging = getMessaging(app);

        try {
            const currentPermission = await Notification.requestPermission();
            setPermission(currentPermission);

            if (currentPermission === 'granted') {
                const fcmToken = await getToken(messaging, {
                    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                });

                if (fcmToken) {
                    console.log('FCM Token obtido:', fcmToken);
                    const tokenRef = doc(db, 'fcmTokens', fcmToken);
                    await setDoc(tokenRef, {
                        uid: user.uid,
                        token: fcmToken,
                        createdAt: new Date().toISOString(),
                    });
                    toast({
                        title: "Notificações Ativadas!",
                        description: "Você agora receberá atualizações importantes.",
                    });
                    return true;
                }
            } else {
                 toast({
                    variant: 'destructive',
                    title: "Permissão Negada",
                    description: "Você precisa permitir as notificações nas configurações do seu navegador ou do app.",
                });
            }
        } catch (err) {
            console.error('An error occurred while retrieving token or permission.', err);
             toast({
                variant: 'destructive',
                title: "Erro",
                description: "Não foi possível ativar as notificações.",
            });
        }
        return false;
    }, [user, toast]);

    // Effect to handle foreground messages
    useEffect(() => {
        if (typeof window === 'undefined' || !app) {
            return;
        }
        
        const messaging = getMessaging(app);

        const unsubscribe = onMessage(messaging, (payload) => {
            console.log('Foreground message received.', payload);
            toast({
                title: payload.notification?.title || "Nova Notificação",
                description: payload.notification?.body,
            });
        });

        return () => {
            unsubscribe();
        };
    }, [toast]);
    
    return { permission, requestPermission };
};
