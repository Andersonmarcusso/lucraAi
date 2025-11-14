
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LogOut, User, Car, Info, Wrench, History, Clock, AlertTriangle, Settings, HardHat } from 'lucide-react';
import PersonalSettingsView from '@/components/views/profile/personal-settings-view';
import VehicleSettingsView from '@/components/views/profile/vehicle-settings-view';
import SettingsView from '@/components/views/profile/settings-view';
import AboutView from '@/components/views/profile/about-view';
import { useProfile } from '@/hooks/use-profile';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import MaintenanceRemindersView from './profile/maintenance-reminders-view';
import MaintenanceHistoryView from './profile/maintenance-history-view';
import ShiftHistoryView from './profile/shift-history-view';
import MaintenanceView from './profile/maintenance-view';
import SupportRequestView from './profile/support-request-view';

export type ProfileViewType = 'main' | 'personal' | 'vehicle' | 'settings' | 'about' | 'maintenance' | 'maintenance_reminders' | 'maintenance_history' | 'shift_history' | 'support_request';

interface ProfileViewProps {
  initialView?: ProfileViewType;
  setInitialView: (view: ProfileViewType) => void;
}

export default function ProfileView({ initialView = 'main', setInitialView }: ProfileViewProps) {
  const [view, setView] = useState<ProfileViewType>(initialView);
  const { profile, loading: profileLoading } = useProfile();
  const router = useRouter();

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const handleSetView = (newView: ProfileViewType) => {
    setView(newView);
    // Reset initialView so it doesn't force a view change on re-render
    if (newView !== 'main') {
      setInitialView('main');
    }
  }

  const handleSignOut = async () => {
    if (auth) {
        await auth.signOut();
    }
    router.push('/login');
  }

  const handleNavigate = (newView: ProfileViewType) => {
    handleSetView(newView);
  }
  
  if (profileLoading || !profile) {
    return null;
  }

  if (view === 'personal') {
    return <PersonalSettingsView onBack={() => handleSetView('main')} />;
  }

  if (view === 'vehicle') {
    return <VehicleSettingsView onBack={() => handleSetView('main')} />;
  }

  if (view === 'settings') {
    return <SettingsView onBack={() => handleSetView('main')} />;
  }
  
  if (view === 'maintenance') {
    return <MaintenanceView onBack={() => handleSetView('main')} onNavigate={(v) => handleSetView(v)} />;
  }

  if (view === 'maintenance_reminders') {
    return <MaintenanceRemindersView onBack={() => handleSetView('maintenance')} />;
  }
  
  if (view === 'maintenance_history') {
    return <MaintenanceHistoryView onBack={() => handleSetView('maintenance')} />;
  }

  if (view === 'shift_history') {
    return <ShiftHistoryView onBack={() => handleSetView('main')} />;
  }

  if (view === 'about') {
    return <AboutView onBack={() => handleSetView('main')} onNavigate={handleNavigate} />;
  }

  if (view === 'support_request') {
    return <SupportRequestView onBack={() => handleSetView('about')} />;
  }

  return (
    <div className="p-4 space-y-6">
       <div className="text-center py-4">
        <h1 className="text-3xl font-bold">{profile.nickname || profile.name}</h1>
      </div>
      
      {profile && !profile.profileComplete && (
        <Card className="bg-yellow-100 dark:bg-yellow-900/40 border-yellow-500/50 hover:bg-yellow-200/80 dark:hover:bg-yellow-900/60 transition-colors cursor-pointer" onClick={() => handleNavigate('personal')}>
          <CardHeader className="p-4">
            <CardTitle className="flex items-center gap-3 text-yellow-800 dark:text-yellow-300">
              <AlertTriangle className="h-5 w-5" />
              Complete seu cadastro!
            </CardTitle>
            <CardDescription className="text-yellow-700 dark:text-yellow-400">
              Adicione suas informações para ter acesso a todos os recursos.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
            <CardTitle>Opções</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('personal')}>
              <User className="w-5 h-5 text-primary" /> Dados Pessoais
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('vehicle')}>
              <Car className="w-5 h-5 text-primary" /> Veículos
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('shift_history')}>
                <Clock className="w-5 h-5 text-primary" /> Histórico de Turnos
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('maintenance')}>
              <HardHat className="w-5 h-5 text-primary" /> Manutenção
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('settings')}>
              <Settings className="w-5 h-5 text-primary" /> Configurações
            </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => handleNavigate('about')}>
              <Info className="w-5 h-5 text-primary" /> Sobre o App
            </Button>
        </CardContent>
      </Card>
      
      <Button variant="destructive" className="w-full" onClick={handleSignOut}>
        <LogOut className="mr-2 h-4 w-4" /> Sair
      </Button>
    </div>
  );
}
