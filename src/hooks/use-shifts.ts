
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, Timestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import type { Shift } from '@/lib/types';
import { useToast } from './use-toast';
import { useProfile } from './use-profile';

interface ActiveShiftInfo {
  startTime: number;
  initialKm: number;
  isPaused: boolean;
  pauseStartTime: number | null; // Timestamp of when the pause began
  totalPausedDuration: number; // in milliseconds
}

const processShiftDoc = (doc: any): Shift => {
    const data = doc.data();
    return {
        id: doc.id,
        startTime: data.startTime instanceof Timestamp ? data.startTime.toDate().toISOString() : data.startTime,
        endTime: data.endTime instanceof Timestamp ? data.endTime.toDate().toISOString() : data.endTime,
        duration: data.duration,
        initialKm: data.initialKm,
        finalKm: data.finalKm,
        distance: data.distance,
    };
};

export function useShifts() {
  const { user } = useAuth();
  const { updateVehicle } = useProfile();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeShift, setActiveShift] = useState<ActiveShiftInfo | null>(null);
  const { toast } = useToast();

  // Active shift logic - remains in localStorage for session persistence
  useEffect(() => {
    if (!user) {
        setActiveShift(null);
        return;
    }
    
    try {
        const savedShiftJSON = localStorage.getItem(`activeShift_${user.uid}`);
        if (savedShiftJSON) {
            const shiftInfo: ActiveShiftInfo = JSON.parse(savedShiftJSON);
             if (shiftInfo.isPaused && shiftInfo.pauseStartTime) {
                // If the app was closed while paused, we need to adjust the totalPausedDuration
                // to account for the time it was closed. But for simplicity, we'll just restart
                // the pause timer. The duration calculation on resume will handle it.
                // A more complex implementation would save Date.now() on close.
            }
            setActiveShift(shiftInfo);
        }
    } catch (error) {
        console.error("Failed to read shift status from localStorage", error);
    }
  }, [user]);


  // Firestore listener for past shifts
  useEffect(() => {
    if (!user || !db) {
      setShifts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const shiftsRef = collection(db, 'profiles', user.uid, 'shifts');
    const q = query(shiftsRef, orderBy('startTime', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const shiftsData = querySnapshot.docs.map(doc => processShiftDoc(doc));
      setShifts(shiftsData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching shifts:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const startShift = useCallback((initialKm: number) => {
    if (!user) return;
    try {
        const shiftInfo: ActiveShiftInfo = {
            startTime: Date.now(),
            initialKm,
            isPaused: false,
            pauseStartTime: null,
            totalPausedDuration: 0,
        };
        localStorage.setItem(`activeShift_${user.uid}`, JSON.stringify(shiftInfo));
        setActiveShift(shiftInfo);
        updateVehicle({ currentKm: initialKm });

        if (typeof window !== 'undefined' && window.Android?.showShiftNotification) {
            window.Android.showShiftNotification();
        }

        toast({
            title: "Turno iniciado!",
            description: "Boas Corridas",
        });
    } catch (error) {
        console.error("Failed to save shift status to localStorage", error);
        toast({
            variant: "destructive",
            title: "Erro ao iniciar turno",
            description: "Não foi possível salvar o estado do turno."
        });
    }
  }, [user, toast, updateVehicle]);

  const pauseShift = useCallback(() => {
    if (!user || !activeShift || activeShift.isPaused) return;
    try {
      const now = Date.now();
      const updatedShift: ActiveShiftInfo = {
        ...activeShift,
        isPaused: true,
        pauseStartTime: now,
      };
      localStorage.setItem(`activeShift_${user.uid}`, JSON.stringify(updatedShift));
      setActiveShift(updatedShift);

      if (typeof window !== 'undefined' && window.Android?.updateShiftNotification) {
          window.Android.updateShiftNotification("Turno Pausado");
      }
      
      toast({ title: "Turno pausado." });
    } catch (error) {
      console.error("Failed to pause shift", error);
    }
  }, [user, activeShift, toast]);

  const resumeShift = useCallback(() => {
    if (!user || !activeShift || !activeShift.isPaused) return;
    try {
      const now = Date.now();
      const pausedDuration = activeShift.pauseStartTime ? now - activeShift.pauseStartTime : 0;
      const updatedShift: ActiveShiftInfo = {
        ...activeShift,
        isPaused: false,
        pauseStartTime: null,
        totalPausedDuration: activeShift.totalPausedDuration + pausedDuration,
      };
      localStorage.setItem(`activeShift_${user.uid}`, JSON.stringify(updatedShift));
      setActiveShift(updatedShift);

      if (typeof window !== 'undefined' && window.Android?.updateShiftNotification) {
        window.Android.updateShiftNotification("Turno em andamento...");
      }

      toast({ title: "Turno retomado!" });
    } catch (error) {
      console.error("Failed to resume shift", error);
    }
  }, [user, activeShift, toast]);


  const endShift = useCallback(async (finalKm: number): Promise<boolean> => {
    if (!user || !db || !activeShift) return false;

    try {
        const endTime = new Date();
        const startTime = new Date(activeShift.startTime);
        
        let finalTotalPausedDuration = activeShift.totalPausedDuration;
        // If shift is ended while paused, account for the last pause duration
        if (activeShift.isPaused && activeShift.pauseStartTime) {
            finalTotalPausedDuration += Date.now() - activeShift.pauseStartTime;
        }

        const duration = (endTime.getTime() - startTime.getTime() - finalTotalPausedDuration) / 1000;
        const distance = finalKm - activeShift.initialKm;
        
        const shiftsRef = collection(db, 'profiles', user.uid, 'shifts');
        await addDoc(shiftsRef, {
            startTime: startTime,
            endTime: endTime,
            duration: Math.max(0, duration), // Ensure duration isn't negative
            initialKm: activeShift.initialKm,
            finalKm: finalKm,
            distance: distance,
        });

        localStorage.removeItem(`activeShift_${user.uid}`);
        setActiveShift(null);
        updateVehicle({ currentKm: finalKm });

        if (typeof window !== 'undefined' && window.Android?.hideShiftNotification) {
            window.Android.hideShiftNotification();
        }
        
        if (typeof window !== 'undefined' && window.Android?.showInterstitialOnShiftEnd) {
            window.Android.showInterstitialOnShiftEnd();
        } else {
            window.dispatchEvent(new CustomEvent('showInterstitialAd'));
        }

        toast({
            title: "Turno finalizado!",
            description: `Duração: ${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m. Distância: ${distance.toFixed(1)} km.`,
        });
        return true;
    } catch (error) {
        console.error("Error saving shift to Firestore:", error);
        toast({
            variant: "destructive",
            title: "Erro ao salvar o turno",
            description: "Não foi possível conectar ao banco de dados."
        });
        return false;
    }
  }, [user, activeShift, toast, updateVehicle]);

  const updateShift = useCallback(async (shiftId: string, data: Partial<Shift>): Promise<boolean> => {
    if (!user || !db) return false;
    
    try {
        const shiftRef = doc(db, 'profiles', user.uid, 'shifts', shiftId);

        const updatedData: Partial<Shift> = { ...data };
        if (data.startTime && data.endTime) {
            updatedData.duration = (new Date(data.endTime).getTime() - new Date(data.startTime).getTime()) / 1000;
        }
        if (data.initialKm !== undefined && data.finalKm !== undefined) {
            updatedData.distance = data.finalKm - data.initialKm;
        }

        await setDoc(shiftRef, updatedData, { merge: true });
        
        toast({ title: 'Turno atualizado!', description: 'As alterações foram salvas com sucesso.' });
        return true;
    } catch (error) {
         console.error("Error updating shift:", error);
        toast({
            variant: "destructive",
            title: "Erro ao atualizar turno",
            description: "Não foi possível salvar as alterações."
        });
        return false;
    }
  }, [user, toast]);

  const deleteShift = useCallback(async (shiftId: string) => {
    if (!user || !db) return;
    try {
        const shiftRef = doc(db, 'profiles', user.uid, 'shifts', shiftId);
        await deleteDoc(shiftRef);
        toast({ title: 'Turno excluído!', description: 'O turno foi removido do seu histórico.' });
    } catch (error) {
        console.error("Error deleting shift:", error);
        toast({
            variant: "destructive",
            title: "Erro ao excluir turno",
            description: "Não foi possível remover o turno."
        });
    }
  }, [user, toast]);

  return { shifts, loading, activeShift, startShift, endShift, pauseShift, resumeShift, updateShift, deleteShift };
}
