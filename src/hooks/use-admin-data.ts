
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { db } from '@/lib/firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import type { Profile } from '@/lib/types';
import { useProfile } from './use-profile';

export type ProfileWithId = Profile & { id: string };

export function useAdminData() {
    const { user } = useAuth();
    const { profile, loading: profileLoading } = useProfile();
    const [users, setUsers] = useState<ProfileWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        // Aguarda o perfil e o usuário estarem carregados
        if (profileLoading || !user) {
            setLoading(true);
            return;
        }

        // Se não há perfil ou o usuário não é admin, encerra o carregamento.
        if (!profile || profile.role !== 'admin') {
            setUsers([]);
            setLoading(false);
            return;
        }

        // Apenas busca os dados se o usuário for um admin confirmado
        const fetchUsers = async () => {
            if (!db) {
                setError(new Error("Firestore não está inicializado."));
                setLoading(false);
                return;
            }
            try {
                const profilesRef = collection(db, 'profiles');
                const q = query(profilesRef);
                const querySnapshot = await getDocs(q);
                
                const usersData = querySnapshot.docs.map(doc => ({
                    ...(doc.data() as Profile),
                    id: doc.id,
                }));
                
                setUsers(usersData);
            } catch (err) {
                console.error("Error fetching admin data:", err);
                setError(err as Error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
        
    }, [user, profile, profileLoading]);

    return { users, loading, error };
}
