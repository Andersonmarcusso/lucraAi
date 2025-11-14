
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp, doc, setDoc } from 'firebase/firestore';
import type { SupportTicket, SupportTicketStatus } from '@/lib/types';
import { useProfile } from './use-profile';

const processTicketDoc = (doc: any): SupportTicket => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
    };
};

// Hook for standard users to submit tickets
export function useSupportTickets() {
    const { user } = useAuth();
    const { profile } = useProfile();

    const addSupportTicket = async (subject: string, message: string) => {
        if (!user || !db || !profile) {
            throw new Error("Usuário não autenticado ou perfil não carregado.");
        };
        const ticketsRef = collection(db, 'supportTickets');
        await addDoc(ticketsRef, {
            subject,
            message,
            status: 'new',
            createdAt: serverTimestamp(),
            userId: user.uid,
            userName: profile.name,
            userEmail: profile.email,
        });
    };

    return { addSupportTicket };
}


// Hook specifically for admins to view and manage all tickets
export function useAdminSupportTickets() {
    const { user } = useAuth();
    const { profile } = useProfile();
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!profile) {
            setLoading(true);
            return;
        }
        
        if (!user || !db || profile.role !== 'admin') {
            setTickets([]);
            setLoading(false);
            return;
        }

        const ticketsRef = collection(db, 'supportTickets');
        const q = query(ticketsRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const ticketsData = querySnapshot.docs.map(doc => processTicketDoc(doc));
            setTickets(ticketsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching support tickets:", error);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, [user, profile]);
    
    const updateTicketStatus = async (ticketId: string, status: SupportTicketStatus) => {
        if (!user || !db || profile?.role !== 'admin') return;
        const ticketRef = doc(db, 'supportTickets', ticketId);
        await setDoc(ticketRef, { status }, { merge: true });
    };


    return { tickets, loading, updateTicketStatus };
}
