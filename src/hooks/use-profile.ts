
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import type { Profile, Vehicle, Expense } from '@/lib/types';
import { defaultGoals } from '@/lib/types';
import { ADMIN_EMAILS } from '@/lib/admin-config';


const generateDefaultProfile = (user: User): Omit<Profile, 'id'> => {
    const isAdmin = user.email ? ADMIN_EMAILS.includes(user.email) : false;

    return {
      name: user.displayName || user.email?.split('@')[0] || 'Novo Usuário',
      nickname: user.displayName || user.email?.split('@')[0],
      email: user.email || '',
      phone: user.phoneNumber || '',
      cityState: 'Não definido',
      vehicles: [],
      goals: defaultGoals,
      role: isAdmin ? 'admin' : 'user',
      profileComplete: false, 
      dob: null,
    }
};

// Helper to calculate average consumption
const calculateAverageConsumption = (fuelExpenses: Expense[]): { consumption: number; method: 'full_tank' | 'partial' | 'none' } => {
    const sortedFuelUps = fuelExpenses
        .filter(e => e.odometer && e.liters && e.odometer > 0 && e.liters > 0)
        .sort((a, b) => (a.odometer ?? 0) - (b.odometer ?? 0));

    // Priority 1: Full Tank method (most accurate)
    const fullTankFillUps = sortedFuelUps.filter(e => e.isFullTank);
    if (fullTankFillUps.length >= 2) {
        let totalDistance = 0;
        let totalLiters = 0;
        for (let i = 1; i < fullTankFillUps.length; i++) {
            const prevFill = fullTankFillUps[i - 1];
            const currentFill = fullTankFillUps[i];
            const distance = (currentFill.odometer ?? 0) - (prevFill.odometer ?? 0);
            
            const litersInBetween = sortedFuelUps
              .filter(e => (e.odometer ?? 0) > (prevFill.odometer ?? 0) && (e.odometer ?? 0) < (currentFill.odometer ?? 0) && !e.isFullTank)
              .reduce((sum, fill) => sum + (fill.liters ?? 0), 0);

            if (distance > 0) {
                 totalDistance += distance;
                 totalLiters += (prevFill.liters ?? 0) + litersInBetween;
            }
        }
        
        if (totalDistance > 0 && totalLiters > 0) {
            return { consumption: totalDistance / totalLiters, method: 'full_tank' };
        }
    }

    // Priority 2: Partial Refueling method (good estimate)
    if (sortedFuelUps.length >= 2) {
        let totalDistance = 0;
        let totalLiters = 0;
        for (let i = 1; i < sortedFuelUps.length; i++) {
            const prevFill = sortedFuelUps[i - 1];
            const currentFill = sortedFuelUps[i];
            const distance = (currentFill.odometer ?? 0) - (prevFill.odometer ?? 0);
            const liters = prevFill.liters ?? 0;
            if (distance > 0 && liters > 0) {
                totalDistance += distance;
                totalLiters += liters;
            }
        }
        if (totalDistance > 0 && totalLiters > 0) {
            return { consumption: totalDistance / totalLiters, method: 'partial' };
        }
    }

    return { consumption: 0, method: 'none' };
};


export function useProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !db) {
            setProfile(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        const profileRef = doc(db, 'profiles', user.uid);
        const unsubscribeProfile = onSnapshot(profileRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data() as Profile;
                if (data.profileComplete === undefined) {
                    data.profileComplete = true;
                }
                setProfile(data);
            } else {
                console.log("No profile found for user, creating one.");
                const newProfile = generateDefaultProfile(user);
                setDoc(profileRef, newProfile).then(() => {
                    setProfile(newProfile as Profile);
                }).catch((error) => {
                    console.error("Error creating profile:", error);
                });
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching profile:", error);
            setLoading(false);
        });

        const expensesRef = collection(db, 'profiles', user.uid, 'expenses');
        const q = query(expensesRef, orderBy('date', 'desc'));

        const unsubscribeExpenses = onSnapshot(q, (snapshot) => {
            const allExpenses: Expense[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
            const fuelExpenses = allExpenses.filter(e => e.category === 'fuel');
            const { consumption, method } = calculateAverageConsumption(fuelExpenses);
            
            setProfile(currentProfile => {
                if (currentProfile && currentProfile.vehicles.length > 0) {
                    const currentVehicle = currentProfile.vehicles.find(v => v.isCurrent);
                    if (currentVehicle && (currentVehicle.averageConsumption !== consumption || currentVehicle.consumptionCalculationMethod !== method)) {
                        const updatedVehicle = { ...currentVehicle, averageConsumption: consumption, consumptionCalculationMethod: method };
                        const updatedVehicles = currentProfile.vehicles.map(v => v.id === currentVehicle.id ? updatedVehicle : v);
                        setDoc(profileRef, { vehicles: updatedVehicles }, { merge: true });
                        return { ...currentProfile, vehicles: updatedVehicles };
                    }
                }
                return currentProfile;
            });
        });


        return () => {
            unsubscribeProfile();
            unsubscribeExpenses();
        }
    }, [user]);
    
    const updateProfile = useCallback(async (data: Partial<Omit<Profile, 'id'>>) => {
        if (!user || !db) return;
        const profileRef = doc(db, 'profiles', user.uid);
        
        const cleanData = Object.fromEntries(
            Object.entries(data).filter(([, value]) => value !== undefined)
        );

        await setDoc(profileRef, cleanData, { merge: true });
    }, [user]);

    const updateVehicle = useCallback(async (vehicleData: Partial<Omit<Vehicle, 'id'>>) => {
        if (!user || !db) return;
        setProfile(currentProfile => {
            if (!currentProfile) return null;
            const updatedVehicles = currentProfile.vehicles.map(v => 
                v.isCurrent ? { ...v, ...vehicleData } : v
            );
            
            const profileRef = doc(db, 'profiles', user.uid);
            setDoc(profileRef, { vehicles: updatedVehicles }, { merge: true });

            return { ...currentProfile, vehicles: updatedVehicles };
        });
    }, [user, db]);

    const setCurrentVehicle = (vehicleId: string) => {
        if (!profile) return;
        const updatedVehicles = profile.vehicles.map(v => ({
            ...v,
            isCurrent: v.id === vehicleId
        }));
        updateProfile({ vehicles: updatedVehicles });
    };
    
    const addVehicle = (vehicle: Omit<Vehicle, 'id' | 'isCurrent' | 'averageConsumption' | 'consumptionCalculationMethod'>) => {
        if (!profile) return;
        const newVehicle: Vehicle = {
            ...vehicle,
            id: crypto.randomUUID(),
            isCurrent: profile.vehicles.length === 0,
            averageConsumption: 0,
            consumptionCalculationMethod: 'none',
        };
        const updatedVehicles = [...profile.vehicles, newVehicle];
        updateProfile({ vehicles: updatedVehicles });
    };

    const updateSingleVehicle = (vehicleId: string, vehicleData: Partial<Omit<Vehicle, 'id' | 'isCurrent' | 'averageConsumption' | 'consumptionCalculationMethod'>>) => {
        if (!profile) return;
        const updatedVehicles = profile.vehicles.map(v =>
            v.id === vehicleId ? { ...v, ...vehicleData } : v
        );
        updateProfile({ vehicles: updatedVehicles });
    };

    const deleteVehicle = (vehicleId: string) => {
        if (!profile) return;
        const vehicleToDelete = profile.vehicles.find(v => v.id === vehicleId);
        if (!vehicleToDelete) return;

        const newVehicles = profile.vehicles.filter(v => v.id !== vehicleId);

        if (vehicleToDelete.isCurrent && newVehicles.length > 0) {
            newVehicles[0].isCurrent = true;
        }

        updateProfile({ vehicles: newVehicles });
    };

    return { profile, loading, updateProfile, updateVehicle, setCurrentVehicle, addVehicle, updateSingleVehicle, deleteVehicle };
}
