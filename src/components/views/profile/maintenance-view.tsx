
'use client';

import { ArrowLeft, Wrench, History, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MaintenanceViewProps {
  onBack: () => void;
  onNavigate: (view: 'maintenance_reminders' | 'maintenance_history') => void;
}

export default function MaintenanceView({ onBack, onNavigate }: MaintenanceViewProps) {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Manutenção</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Opções de Manutenção</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => onNavigate('maintenance_reminders')}>
              <Wrench className="w-5 h-5 text-primary" /> Lembretes de Manutenção
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={() => onNavigate('maintenance_history')}>
              <History className="w-5 h-5 text-primary" /> Histórico de Manutenção
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
