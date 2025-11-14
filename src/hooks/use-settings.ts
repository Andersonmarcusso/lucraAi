
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { updateSettings as updateSettingsFlow } from '@/ai/flows/update-settings-flow';


export interface AppSettings {
  adBannerId: string;
  interstitialAdId: string;
  adsEnabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export const defaultSettings: AppSettings = {
    adBannerId: "ca-app-pub-9398262472976335/3124716500",
    interstitialAdId: "ca-app-pub-9398262472976335/1834806592",
    adsEnabled: true,
    maintenanceMode: false,
    maintenanceMessage: "O LucraAí está em manutenção para trazermos novidades. Por favor, tente novamente mais tarde."
};

export function useSettings() {
    const [settings, setSettings] = useState<AppSettings>(defaultSettings);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!db) {
            console.warn("Firestore not available. Using default settings.");
            setSettings(defaultSettings);
            setLoading(false);
            return;
        }

        const settingsRef = doc(db, 'config', 'appSettings');
        const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
            if (docSnap.exists()) {
                const fetchedSettings = docSnap.data() as AppSettings;
                setSettings(fetchedSettings);
            } else {
                setDoc(settingsRef, defaultSettings);
                setSettings(defaultSettings);
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching settings from Firestore:", error);
            setSettings(defaultSettings);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateSettings = async (data: Partial<AppSettings> & { documentPath: string }) => {
        if (!db) {
            throw new Error("Firestore não está disponível.");
        }
        // Chama a função de servidor segura
        const result = await updateSettingsFlow(data);
        if (!result.success) {
            throw new Error(result.message);
        }
        return result;
    };

    return { settings, loading, updateSettings };
}
