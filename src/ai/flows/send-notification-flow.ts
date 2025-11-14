
'use server';
/**
 * @fileOverview Flow para enviar notificações push para os usuários.
 *
 * - sendNotification - Envia uma notificação para todos os usuários com tokens FCM.
 * - SendNotificationInput - O tipo de entrada para a função sendNotification.
 */

import { z } from 'zod';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

const SendNotificationInputSchema = z.object({
  title: z.string().describe('O título da notificação.'),
  message: z.string().describe('O corpo da mensagem da notificação.'),
});
export type SendNotificationInput = z.infer<typeof SendNotificationInputSchema>;


export async function sendNotification(input: SendNotificationInput): Promise<{success: boolean; message: string}> {
    try {
        const { title, message } = SendNotificationInputSchema.parse(input);
        const adminApp = getFirebaseAdminApp();
        const db = getFirestore(adminApp);
        const messaging = getMessaging(adminApp);

        // 1. Obter todos os tokens FCM do Firestore
        const tokensSnapshot = await db.collection('fcmTokens').get();
        if (tokensSnapshot.empty) {
            console.log('Nenhum token FCM encontrado.');
            return { success: false, message: 'Nenhum usuário para notificar.' };
        }

        const tokens = tokensSnapshot.docs.map(doc => doc.data().token);
        
        // Remove duplicatas, se houver
        const uniqueTokens = [...new Set(tokens)];

        if (uniqueTokens.length === 0) {
             return { success: false, message: 'Nenhum token válido para notificar.' };
        }

        // 2. Montar a mensagem da notificação
        const notificationPayload = {
            notification: {
                title: title,
                body: message,
            },
            webpush: {
                notification: {
                    icon: '/favicon.ico', // Opcional: adicione um ícone
                },
            },
            tokens: uniqueTokens,
        };

        // 3. Enviar a notificação para os tokens
        const response = await messaging.sendEachForMulticast(notificationPayload);
        
        console.log(`${response.successCount} mensagens enviadas com sucesso.`);

        if (response.failureCount > 0) {
            const failedTokens: string[] = [];
            response.responses.forEach((resp, idx) => {
                if (!resp.success) {
                    failedTokens.push(uniqueTokens[idx]);
                    console.error(`Falha ao enviar para o token ${uniqueTokens[idx]}:`, resp.error);
                }
            });
            // Opcional: Lógica para limpar tokens inválidos do banco de dados
        }

        return { success: true, message: `Notificação enviada para ${response.successCount} usuário(s).` };

    } catch (error) {
        console.error('Erro ao enviar notificação:', error);
        const errorMessage = error instanceof Error ? error.message : 'Falha ao enviar notificações.';
        return { success: false, message: errorMessage };
    }
}
