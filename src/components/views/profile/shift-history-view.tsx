
'use client';

import { useState, useMemo } from 'react';
import { ArrowLeft, History, Pencil, Clock, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useShifts } from '@/hooks/use-shifts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ShiftEditDialog from './shift-edit-dialog';
import type { Shift } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface ShiftHistoryViewProps {
  onBack: () => void;
}

const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
};

export default function ShiftHistoryView({ onBack }: ShiftHistoryViewProps) {
  const { shifts, updateShift, deleteShift } = useShifts();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);

  // Ordena os turnos do mais recente para o mais antigo
  const sortedShifts = useMemo(() => {
    return [...shifts].sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime());
  }, [shifts]);

  const handleEditClick = (shift: Shift) => {
    setEditingShift(shift);
    setIsDialogOpen(true);
  };

  return (
    <>
      <div className="p-4 space-y-6 h-full flex flex-col">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Histórico de Turnos</h1>
        </div>

        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" /> Seus Turnos
            </CardTitle>
            <CardDescription>
              Visualize e edite seus turnos passados.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 -mt-2">
            <ScrollArea className="h-[calc(100vh-20rem)] pr-4">
              <div className="space-y-4">
                {sortedShifts.length > 0 ? (
                  sortedShifts.map((shift) => (
                    <Card key={shift.id} className="p-3">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1">
                                <div>
                                    <p className="font-semibold">
                                        {format(new Date(shift.startTime), 'dd/MM/yy', { locale: ptBR })}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {format(new Date(shift.startTime), 'p', { locale: ptBR })} - {format(new Date(shift.endTime), 'p', { locale: ptBR })}
                                    </p>
                                </div>
                                <Separator orientation="vertical" className="hidden sm:block h-6" />
                                <div className="flex items-center gap-4">
                                     <div className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-primary" />
                                        <span className="font-medium text-sm">{formatDuration(shift.duration)}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Route className="w-4 h-4 text-primary" />
                                        <span className="font-medium text-sm">{shift.distance} km</span>
                                    </div>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(shift)}>
                                <Pencil className="w-4 h-4" />
                                <span className="sr-only">Editar Turno</span>
                            </Button>
                        </div>
                    </Card>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center text-center h-48">
                    <Clock className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Nenhum turno finalizado encontrado.
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Inicie e encerre um turno para vê-lo aqui.
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <ShiftEditDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        shift={editingShift}
        onSave={updateShift}
        onDelete={deleteShift}
      />
    </>
  );
}
