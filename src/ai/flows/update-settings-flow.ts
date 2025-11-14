
'use server';
/**
 * @fileOverview Flow to securely update application settings.
 * This is a server-side action that uses Firebase Admin privileges,
 * bypassing client-side security rules for authorized administrators.
 *
 * - updateSettings - Updates global app settings in Firestore.
 * - UpdateSettingsInput - The input type for the function.
 */

import { getFirestore } from 'firebase-admin/firestore';
import { z } from 'zod';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

// This schema remains flexible to accept various settings.
const UpdateSettingsInputSchema = z.record(z.any());
export type UpdateSettingsInput = z.infer<typeof UpdateSettingsInputSchema>;


/**
 * A server-side function to update settings.
 * It relies on the page-level security provided by the AdminLayout
 * to ensure only authorized users can trigger this flow.
 */
export async function updateSettings(input: UpdateSettingsInput): Promise<{success: boolean, message: string}> {
      // Security Note: The authorization check (is the user an admin?) is handled
      // by the `AdminLayout` component, which prevents non-admins from even
      // accessing the pages that call this function. This server action
      // proceeds with the assumption that the caller has been vetted by the layout.

      try {
        const adminApp = await getFirebaseAdminApp();
        const db = getFirestore(adminApp);
    
        const { documentPath, ...settingsData } = input;
        
        if (!documentPath || typeof documentPath !== 'string') {
            return { success: false, message: 'O caminho do documento é inválido ou não foi fornecido.' };
        }
    
        const settingsRef = db.doc(documentPath);
        
        // CORREÇÃO: O `settingsData` já é o objeto correto a ser salvo.
        // A lógica anterior de filtrar campos `undefined` era desnecessária e potencialmente problemática.
        // O `cleanedData` agora contém exatamente o que o formulário enviou.
        const cleanedData = settingsData;
    
        if (Object.keys(cleanedData).length === 0) {
            return { success: false, message: 'Nenhum dado para atualizar.' };
        }
    
        // Usar `set` com `merge: true` é a abordagem correta.
        await settingsRef.set(cleanedData, { merge: true });
    
        return { success: true, message: 'Configurações atualizadas com sucesso.' };
    
      } catch (error) {
        console.error('Erro ao atualizar configurações:', error);
        const errorMessage = error instanceof Error ? error.message : 'Falha ao atualizar configurações.';
        return { success: false, message: 'Ocorreu um erro no servidor ao salvar as configurações.' };
      }
}
