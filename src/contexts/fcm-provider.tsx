
'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useFcm, type NotificationPermission } from '@/hooks/use-fcm';

interface FcmContextType {
  permission: NotificationPermission;
  requestPermission: () => Promise<boolean>;
}

const FcmContext = createContext<FcmContextType | undefined>(undefined);

export function FcmProvider({ children }: { children: ReactNode }) {
  const { permission, requestPermission } = useFcm();

  return (
    <FcmContext.Provider value={{ permission, requestPermission }}>
      {children}
    </FcmContext.Provider>
  );
}

export const useFcmContext = () => {
  const context = useContext(FcmContext);
  if (context === undefined) {
    throw new Error('useFcmContext must be used within a FcmProvider');
  }
  return context;
};
