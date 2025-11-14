
'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFcmContext } from '@/contexts/fcm-provider';

export default function NotificationCard() {
    const { permission } = useFcmContext();

    const handleOpenSettings = () => {
        if (typeof window !== 'undefined' && window.Android && typeof window.Android.openNotificationSettings === 'function') {
            window.Android.openNotificationSettings();
        }
    };
    
    // Mostra o card se a permissão não estiver concedida.
    if (permission === 'granted') {
        return null;
    }

    return (
        <Card className="w-full max-w-sm bg-blue-50 dark:bg-blue-900/20 border-blue-500/30">
            <CardHeader className='p-4 pb-2'>
                <CardTitle className="flex items-center gap-3 text-blue-800 dark:text-blue-300 text-lg">
                    <Bell className="h-5 w-5" />
                    Permissão Necessária
                </CardTitle>
            </CardHeader>
            <CardContent className='p-4 pt-0'>
                <CardDescription className="text-blue-700 dark:text-blue-400 mb-4">
                    Para iniciar um turno, é necessário ativar as notificações. Isso garante que o cronômetro funcione corretamente mesmo com o app fechado.
                </CardDescription>
                <Button className="w-full" size="sm" onClick={handleOpenSettings}>
                    Ativar Notificações
                </Button>
            </CardContent>
        </Card>
    );
}
