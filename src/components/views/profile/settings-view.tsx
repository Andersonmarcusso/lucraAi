
'use client';

import { useTheme } from 'next-themes';
import { ArrowLeft, Bell, Moon, Sun, Shield, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useFcmContext } from '@/contexts/fcm-provider';
import SecuritySettingsView from './security-settings-view';
import { useState } from 'react';


const NotificationSettings = () => {
    const { permission } = useFcmContext();

    const handleOpenSettings = () => {
        if (typeof window !== 'undefined' && window.Android && typeof window.Android.openNotificationSettings === 'function') {
            window.Android.openNotificationSettings();
        }
    };

    if (permission === 'granted') {
        return (
             <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <Label htmlFor="notification-status" className="flex items-center gap-3 cursor-pointer text-base">
                    <Bell className="w-5 h-5 text-primary" />
                    <span>Notificações</span>
                </Label>
                <Button variant="outline" size="sm" onClick={handleOpenSettings}>Gerenciar</Button>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-2 rounded-lg border p-3">
             <div className="space-y-0.5">
                <Label htmlFor="notification-enable" className="text-base flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" /> Ativar Notificações
                </Label>
                <p className="text-sm text-muted-foreground">
                    Receba alertas e lembretes importantes do LucraAí.
                </p>
            </div>
            <p className="text-xs text-destructive">É necessário ativar as notificações nas configurações do seu celular.</p>
            <Button size="sm" onClick={handleOpenSettings}>
                Abrir Configurações <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
        </div>
    )
}

interface SettingsViewProps {
  onBack: () => void;
}

export default function SettingsView({ onBack }: SettingsViewProps) {
  const { theme, setTheme } = useTheme();
  const [view, setView] = useState<'main' | 'security'>('main');

  if (view === 'security') {
    return <SecuritySettingsView onBack={() => setView('main')} />;
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Configurações</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Geral</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <Label htmlFor="dark-mode" className="flex items-center gap-3 cursor-pointer text-base">
                    {theme === 'dark' ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
                    <span>Modo Escuro</span>
                </Label>
                <Switch 
                    id="dark-mode"
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
            </div>
            <NotificationSettings />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Conta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => setView('security')}>
              <Shield className="w-5 h-5 text-primary" /> Segurança e Privacidade
            </Button>
        </CardContent>
      </Card>

    </div>
  );
}
