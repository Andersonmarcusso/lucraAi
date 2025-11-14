
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Timestamp } from 'firebase/firestore';
import type { Suggestion } from '@/lib/types';
import { useProfile } from './use-profile';

const processSuggestionDoc = (doc: any): Suggestion => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
    };
};

// Hook for standard users to submit suggestions
export function useSuggestions() {
    const { user } = useAuth();
    const { profile } = useProfile();

    const addSuggestion = async (text: string) => {
        if (!user || !db || !profile) {
            throw new Error("User not authenticated or profile not loaded.");
        };
        const suggestionsRef = collection(db, 'suggestions');
        await addDoc(suggestionsRef, {
            text,
            createdAt: serverTimestamp(),
            userId: user.uid,
            userName: profile.name,
            userEmail: profile.email,
        });
    };

    return { addSuggestion };
}


// Hook specifically for admins to view all suggestions
export function useAdminSuggestions() {
    const { user } = useAuth();
    const { profile } = useProfile();
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Wait until profile is loaded to check role
        if (!profile) {
            setLoading(true);
            return;
        }
        
        // If user is not an admin, or not logged in, stop loading and return empty.
        if (!user || !db || profile.role !== 'admin') {
            setSuggestions([]);
            setLoading(false);
            return;
        }

        // Proceed to fetch data only if user is an admin
        const suggestionsRef = collection(db, 'suggestions');
        const q = query(suggestionsRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const suggestionsData = querySnapshot.docs.map(doc => processSuggestionDoc(doc));
            setSuggestions(suggestionsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching suggestions:", error);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, [user, profile]);


    return { suggestions, loading };
}
