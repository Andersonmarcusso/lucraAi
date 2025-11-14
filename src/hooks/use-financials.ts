
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp, doc, setDoc, deleteDoc } from 'firebase/firestore';
import type { Earning, Expense } from '@/lib/types';
import { useToast } from './use-toast';
import { useProfile } from './use-profile';


// Helper to convert Firestore Timestamps to ISO strings
const processDoc = <T,>(doc: any): T => {
    const data = doc.data();
    const id = doc.id;
    const processedData: any = { id };
    for (const key in data) {
        if (data[key] instanceof Timestamp) {
            processedData[key] = data[key].toDate().toISOString();
        } else {
            processedData[key] = data[key];
        }
    }
    return processedData as T;
};

// Helper to remove undefined properties from an object before saving to Firestore
const cleanData = (data: Record<string, any>) => {
    const cleaned: Record<string, any> = {};
    for (const key in data) {
        if (data[key] !== undefined) {
            cleaned[key] = data[key];
        }
    }
    return cleaned;
};


export function useEarnings() {
    const { user } = useAuth();
    const [earnings, setEarnings] = useState<Earning[]>([]);
    const { toast } = useToast();
    
    useEffect(() => {
        if (!user || !db) {
            setEarnings([]);
            return;
        }
        
        const earningsRef = collection(db, 'profiles', user.uid, 'earnings');
        const q = query(earningsRef, orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const earningsData = querySnapshot.docs.map(doc => processDoc<Earning>(doc));
            setEarnings(earningsData);
        }, (error) => {
            console.error("Error fetching earnings:", error);
        });
        
        return () => unsubscribe();
    }, [user]);

    const addEarning = async (earning: Omit<Earning, 'id'>) => {
        if (!user || !db) return;
        const earningsRef = collection(db, 'profiles', user.uid, 'earnings');
        const cleanedEarning = cleanData({
            ...earning,
            date: new Date(earning.date)
        });
        await addDoc(earningsRef, cleanedEarning);
    };
    
    const updateEarning = async (earningId: string, data: Partial<Earning>) => {
        if (!user || !db) return;
        const earningRef = doc(db, 'profiles', user.uid, 'earnings', earningId);
        
        const dataToSave = { ...data };
        if (data.date) {
            dataToSave.date = new Date(data.date) as any;
        }

        await setDoc(earningRef, cleanData(dataToSave), { merge: true });
        toast({ title: 'Ganho atualizado!', description: 'Suas alterações foram salvas.' });
    };

    const deleteEarning = async (earningId: string) => {
        if (!user || !db) return;
        const earningRef = doc(db, 'profiles', user.uid, 'earnings', earningId);
        await deleteDoc(earningRef);
        toast({ title: 'Ganho excluído!', description: 'O lançamento foi removido do seu histórico.' });
    };

    return { earnings, addEarning, updateEarning, deleteEarning };
}

export function useExpenses() {
    const { user } = useAuth();
    const { updateVehicle } = useProfile();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        if (!user || !db) {
            setExpenses([]);
            return;
        }

        const expensesRef = collection(db, 'profiles', user.uid, 'expenses');
        const q = query(expensesRef, orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const expensesData = querySnapshot.docs.map(doc => processDoc<Expense>(doc));
            setExpenses(expensesData);
        }, (error) => {
            console.error("Error fetching expenses:", error);
        });
        
        return () => unsubscribe();
    }, [user]);

    const addExpense = async (expense: Omit<Expense, 'id'>) => {
        if (!user || !db) return;
        const expensesRef = collection(db, 'profiles', user.uid, 'expenses');
        const cleanedExpense = cleanData({
            ...expense,
            date: new Date(expense.date)
        });
        await addDoc(expensesRef, cleanedExpense);

        // If it's a fuel expense with odometer, update the vehicle's currentKm
        if (expense.category === 'fuel' && expense.odometer && expense.odometer > 0) {
            updateVehicle({ currentKm: expense.odometer });
        }
    };

    const updateExpense = async (expenseId: string, data: Partial<Expense>) => {
        if (!user || !db) return;
        const expenseRef = doc(db, 'profiles', user.uid, 'expenses', expenseId);
        
        const dataToSave = { ...data };
        if (data.date) {
            dataToSave.date = new Date(data.date) as any;
        }

        await setDoc(expenseRef, cleanData(dataToSave), { merge: true });

        // If odometer was updated in a fuel expense, also update the vehicle
        if (data.category === 'fuel' && data.odometer && data.odometer > 0) {
            updateVehicle({ currentKm: data.odometer });
        }

        toast({ title: 'Despesa atualizada!', description: 'Suas alterações foram salvas.' });
    };

    const deleteExpense = async (expenseId: string) => {
        if (!user || !db) return;
        const expenseRef = doc(db, 'profiles', user.uid, 'expenses', expenseId);
        await deleteDoc(expenseRef);
        toast({ title: 'Despesa excluída!', description: 'O lançamento foi removido do seu histórico.' });
    };

    return { expenses, addExpense, updateExpense, deleteExpense };
}
