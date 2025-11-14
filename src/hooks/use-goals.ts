'use client';

import { useProfile } from './use-profile';
import type { Goals } from '@/lib/types';
import { defaultGoals } from '@/lib/types';

export function useGoals() {
  const { profile } = useProfile();
  
  // This hook now relies entirely on useProfile to get the profile document,
  // which contains the goals. Goal setting is handled via useProfile's updateProfile function.
  const goals = profile?.goals || defaultGoals;

  return { goals };
}
