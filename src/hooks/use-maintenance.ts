'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, doc, addDoc, setDoc, deleteDoc, query, onSnapshot, Timestamp } from 'firebase/firestore';
import type { MaintenanceReminder } from '@/lib/types';
import { subMonths } from 'date-fns';

const defaultReminders: Omit<MaintenanceReminder, 'id'>[] = [
  {
    type: 'oil_change',
    name: 'Troca de Óleo',
    lastKm: 0,
    lastDate: subMonths(new Date(), 1).toISOString(),
    intervalKm: 10000,
    intervalMonths: 6,
  },
  {
    type: 'tire_rotation',
    name: 'Rodízio de Pneus',
    lastKm: 0,
    lastDate: subMonths(new Date(), 3).toISOString(),
    intervalKm: 8000,
    intervalMonths: 4,
  },
];

const processReminderDoc = (doc: any): MaintenanceReminder => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        lastDate: data.lastDate instanceof Timestamp ? data.lastDate.toDate().toISOString() : data.lastDate,
    };
};

export function useMaintenance() {
    const { user } = useAuth();
    const [reminders, setReminders] = useState<MaintenanceReminder[]>([]);

    useEffect(() => {
        if (!user || !db) {
            setReminders([]);
            return;
        }

        const remindersRef = collection(db, 'profiles', user.uid, 'maintenance');
        const q = query(remindersRef);

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            if (querySnapshot.empty && querySnapshot.metadata.hasPendingWrites === false) {
                 // If collection is empty for a new user, populate with defaults
                defaultReminders.forEach(async (reminder) => {
                    await addDoc(remindersRef, { ...reminder, lastDate: new Date(reminder.lastDate) });
                });
            } else {
                const remindersData = querySnapshot.docs.map(doc => processReminderDoc(doc));
                setReminders(remindersData);
            }
        }, (error) => {
            console.error("Error fetching maintenance reminders:", error);
        });

        return () => unsubscribe();
    }, [user]);
    
    const addReminder = async (reminder: Omit<MaintenanceReminder, 'id'>) => {
        if (!user || !db) return;
        const remindersRef = collection(db, 'profiles', user.uid, 'maintenance');
        await addDoc(remindersRef, {
            ...reminder,
            lastDate: new Date(reminder.lastDate) // ensure it's a date object for Firestore
        });
    };

    const updateReminder = async (updatedReminder: MaintenanceReminder) => {
        if (!user || !db) return;
        const { id, ...data } = updatedReminder;
        const reminderRef = doc(db, 'profiles', user.uid, 'maintenance', id);
        await setDoc(reminderRef, {
            ...data,
            lastDate: new Date(data.lastDate)
        }, { merge: true });
    }
    
    const deleteReminder = async (id: string) => {
        if (!user || !db) return;
        const reminderRef = doc(db, 'profiles', user.uid, 'maintenance', id);
        await deleteDoc(reminderRef);
    }

    return { reminders, addReminder, updateReminder, deleteReminder };
}
