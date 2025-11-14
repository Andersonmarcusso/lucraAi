
'use client';

import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Wrench, Droplets, RefreshCw, PlusCircle, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { format, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { MaintenanceReminder, MaintenanceType } from '@/lib/types';
import { useMaintenance } from '@/hooks/use-maintenance';
import { useShifts } from '@/hooks/use-shifts';
import { useToast } from '@/hooks/use-toast';
import MaintenanceFormDialog from './maintenance-form-dialog';
import { useProfile } from '@/hooks/use-profile';

interface MaintenanceRemindersViewProps {
  onBack: () => void;
}

const maintenanceIcons: Record<MaintenanceType, React.ElementType> = {
    oil_change: Droplets,
    tire_rotation: RefreshCw,
};

const MaintenanceItem = ({ reminder, currentKm, onEdit }: { reminder: MaintenanceReminder; currentKm: number; onEdit: (reminder: MaintenanceReminder) => void; }) => {
  const [progress, setProgress] = useState(0);

  const reminderDate = new Date(reminder.lastDate);
  const nextServiceKm = reminder.lastKm + reminder.intervalKm;
  const displayNextServiceDate = addMonths(reminderDate, reminder.intervalMonths);

  useEffect(() => {
    const nextServiceDate = addMonths(new Date(reminder.lastDate), reminder.intervalMonths);
    
    // Ensure currentKm is not less than lastKm for calculation
    const effectiveCurrentKm = Math.max(currentKm, reminder.lastKm);

    const kmProgress = reminder.intervalKm > 0 
      ? Math.min(Math.round(((effectiveCurrentKm - reminder.lastKm) / reminder.intervalKm) * 100), 100)
      : 0;

    const timeDiffTotal = nextServiceDate.getTime() - new Date(reminder.lastDate).getTime();
    const timeDiffCurrent = new Date().getTime() - new Date(reminder.lastDate).getTime();
    
    const timeProgress = reminder.intervalMonths > 0 && timeDiffTotal > 0
      ? Math.min(Math.round((timeDiffCurrent / timeDiffTotal) * 100), 100)
      : 0;

    const finalProgress = Math.max(kmProgress, timeProgress);
    setProgress(finalProgress);
  }, [reminder, currentKm]);
  
  const Icon = maintenanceIcons[reminder.type] || Wrench;

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div className='flex items-center gap-3'>
                <Icon className="w-6 h-6 text-primary" />
                <CardTitle className="text-lg">{reminder.name}</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onEdit(reminder)}>
                <Pencil className="w-4 h-4 mr-2" /> Editar
            </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2 text-center">
                {progress >= 85 ? `Manutenção ${progress < 100 ? 'próxima' : 'vencida'}!` : `Progresso até a próxima manutenção`}
            </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="font-semibold">Última Manutenção</p>
            <p>{format(reminderDate, 'dd/MM/yyyy', { locale: ptBR })}</p>
            <p>{reminder.lastKm.toLocaleString('pt-BR')} km</p>
          </div>
          <div className="space-y-1">
            <p className="font-semibold">Próxima Manutenção</p>
            <p>~ {format(displayNextServiceDate, 'dd/MM/yyyy', { locale: ptBR })}</p>
            <p>{nextServiceKm.toLocaleString('pt-BR')} km</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function MaintenanceRemindersView({ onBack }: MaintenanceRemindersViewProps) {
  const { reminders, addReminder, updateReminder, deleteReminder } = useMaintenance();
  const { profile } = useProfile();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<MaintenanceReminder | null>(null);

  const currentVehicle = useMemo(() => profile?.vehicles.find(v => v.isCurrent), [profile]);
  const currentKm = useMemo(() => currentVehicle?.currentKm ?? 0, [currentVehicle]);
  
  const handleAddClick = () => {
    setEditingReminder(null);
    setIsDialogOpen(true);
  }

  const handleEditClick = (reminder: MaintenanceReminder) => {
    setEditingReminder(reminder);
    setIsDialogOpen(true);
  }

  const handleSave = async (data: Omit<MaintenanceReminder, 'id'>) => {
    if (editingReminder) {
      await updateReminder({ ...data, id: editingReminder.id });
      toast({ title: 'Lembrete atualizado!', description: 'As informações de manutenção foram salvas.' });
    } else {
      await addReminder(data);
      toast({ title: 'Lembrete adicionado!', description: 'Um novo lembrete de manutenção foi criado.' });
    }
  };

  const handleDelete = async (id: string) => {
    await deleteReminder(id);
    toast({ title: 'Lembrete excluído!', description: 'O lembrete de manutenção foi removido.' });
  };


  return (
    <>
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Lembretes de Manutenção</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" /> Status do Veículo
          </CardTitle>
          <CardDescription>
            Acompanhe os próximos serviços do seu veículo. A quilometragem atual é baseada no seu último turno encerrado ou no valor salvo no seu veículo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reminders.length > 0 ? (
             reminders.map((reminder) => (
                <MaintenanceItem key={reminder.id} reminder={reminder} currentKm={currentKm} onEdit={handleEditClick} />
              ))
          ) : (
            <p className="text-muted-foreground text-center py-8">Nenhum lembrete de manutenção cadastrado.</p>
          )}
        </CardContent>
      </Card>
      
      <Button variant="outline" className="w-full" onClick={handleAddClick}>
        <PlusCircle className="mr-2 h-4 w-4" />
        Adicionar Novo Lembrete de Serviço
      </Button>
    </div>
    <MaintenanceFormDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        reminder={editingReminder}
        onSave={handleSave}
        onDelete={handleDelete}
    />
    </>
  );
}
