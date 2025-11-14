
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Play, Square, Clock, Route, User, Car, Pause, PlayCircle } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useShifts } from '@/hooks/use-shifts';
import { useProfile } from '@/hooks/use-profile';
import { Separator } from '../ui/separator';
import type { Tab } from '@/lib/types';
import NotificationCard from './shift/notification-card';
import { type ProfileViewType } from './profile-view';
import { cn } from '@/lib/utils';


const startShiftSchema = z.object({
  initialKm: z.coerce.number().min(0, 'A quilometragem deve ser um número positivo.'),
});

const endShiftSchema = z.object({
  finalKm: z.coerce.number().min(0, 'A quilometragem deve ser um número positivo.'),
});

const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
};

interface ShiftViewProps {
  setActiveTab: (tab: Tab, subView?: ProfileViewType) => void;
}

export default function ShiftView({ setActiveTab }: ShiftViewProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isStartDialogOpen, setStartDialogOpen] = useState(false);
  const [isEndDialogOpen, setEndDialogOpen] = useState(false);
  const { shifts, activeShift, startShift, endShift, pauseShift, resumeShift, loading: shiftsLoading } = useShifts();
  const { profile, loading: profileLoading } = useProfile();

  const currentVehicle = useMemo(() => profile?.vehicles.find(v => v.isCurrent), [profile]);
  const lastThreeShifts = useMemo(() => {
    if (!shifts) return [];
    return [...shifts]
        .sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime())
        .slice(0, 3);
  }, [shifts]);

  const startForm = useForm<z.infer<typeof startShiftSchema>>({
    resolver: zodResolver(startShiftSchema),
    defaultValues: { initialKm: undefined },
  });

  const endForm = useForm<z.infer<typeof endShiftSchema>>({
    resolver: zodResolver(endShiftSchema),
    defaultValues: { finalKm: undefined },
  });

  useEffect(() => {
    if (isStartDialogOpen && profile && currentVehicle) {
      startForm.reset({ initialKm: currentVehicle.currentKm });
    }
  }, [isStartDialogOpen, profile, currentVehicle, startForm]);

  const formatTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;
    return [hours, minutes, seconds].map((v) => (v < 10 ? '0' + v : v)).join(':');
  };

  useEffect(() => {
    if (!activeShift || activeShift.isPaused) {
      if (activeShift) {
        const currentElapsedTime = Math.floor((Date.now() - activeShift.startTime - activeShift.totalPausedDuration) / 1000);
        setElapsedTime(Math.max(0, currentElapsedTime));
      } else {
        setElapsedTime(0);
      }
      return;
    }

    const timer = setInterval(() => {
      const currentElapsedTime = Math.floor((Date.now() - activeShift.startTime - activeShift.totalPausedDuration) / 1000);
      setElapsedTime(Math.max(0, currentElapsedTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeShift]);
  
  useEffect(() => {
      if (activeShift) {
          endForm.setValue('finalKm', activeShift.initialKm);
      }
  }, [activeShift, endForm]);

  const handleConfirmStart = (values: z.infer<typeof startShiftSchema>) => {
    startShift(values.initialKm);
    setStartDialogOpen(false);
    startForm.reset({ initialKm: undefined });
  };
  
  const handleConfirmEnd = async (values: z.infer<typeof endShiftSchema>) => {
    if (!activeShift) return;
    if (values.finalKm < activeShift.initialKm) {
      endForm.setError("finalKm", { type: "manual", message: "KM final não pode ser menor que o inicial." });
      return;
    }
    
    if (await endShift(values.finalKm)) {
        if (currentVehicle) {
            // This is a fire-and-forget update, no need to await it
        }
        setEndDialogOpen(false);
        endForm.reset({ finalKm: undefined });
    }
  };

  if (profileLoading || shiftsLoading) {
    return null;
  }
  
  if (!activeShift) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex flex-col items-center justify-center flex-grow p-4 space-y-4">
          
           {profile && !profile.profileComplete && (
            <Card className="w-full max-w-sm bg-yellow-100 dark:bg-yellow-900/40 border-yellow-500/50 hover:bg-yellow-200/80 dark:hover:bg-yellow-900/60 transition-colors cursor-pointer" onClick={() => setActiveTab('profile', 'personal')}>
                <CardHeader className="p-4">
                <CardTitle className="flex items-center gap-3 text-yellow-800 dark:text-yellow-300">
                    <User className="h-5 w-5" />
                    Finalize seus Dados
                </CardTitle>
                <CardDescription className="text-yellow-700 dark:text-yellow-400">
                    Clique para adicionar suas informações pessoais e começar.
                </CardDescription>
                </CardHeader>
            </Card>
           )}

           {profile && profile.vehicles.length === 0 && (
            <Card className="w-full max-w-sm bg-blue-100 dark:bg-blue-900/40 border-blue-500/50 hover:bg-blue-200/80 dark:hover:bg-blue-900/60 transition-colors cursor-pointer" onClick={() => setActiveTab('profile', 'vehicle')}>
                <CardHeader className="p-4">
                <CardTitle className="flex items-center gap-3 text-blue-800 dark:text-blue-300">
                    <Car className="h-5 w-5" />
                    Cadastre seu Veículo
                </CardTitle>
                <CardDescription className="text-blue-700 dark:text-blue-400">
                    Adicione um veículo para registrar seus turnos e despesas.
                </CardDescription>
                </CardHeader>
            </Card>
           )}

            <NotificationCard />

          <Button size="lg" className="w-full max-w-sm h-24 text-2xl" onClick={() => setStartDialogOpen(true)}>
            <Play className="mr-4 h-8 w-8" /> Iniciar Turno
          </Button>
        </div>

        {lastThreeShifts.length > 0 && (
          <div className="p-4 pt-0">
              <Card className="w-full max-w-sm mx-auto">
                <CardHeader>
                  <CardTitle className="text-lg">Últimos Turnos Finalizados</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {lastThreeShifts.map((shift, index) => (
                    <div key={shift.id}>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">{format(new Date(shift.endTime), 'dd/MM/yy')}</span>
                        <div className="flex items-center gap-4">
                            <span className="font-semibold flex items-center gap-2">
                                <Clock className="w-4 h-4 text-primary" /> {formatDuration(shift.duration)}
                            </span>
                            <span className="font-semibold flex items-center gap-2">
                                <Route className="w-4 h-4 text-primary" /> {shift.distance} km
                            </span>
                        </div>
                      </div>
                      {index < lastThreeShifts.length - 1 && <Separator className="mt-3" />}
                    </div>
                  ))}
                </CardContent>
              </Card>
          </div>
        )}
        
        <AlertDialog open={isStartDialogOpen} onOpenChange={setStartDialogOpen}>
          <AlertDialogContent>
            <Form {...startForm}>
              <form onSubmit={startForm.handleSubmit(handleConfirmStart)} className="space-y-4">
                <AlertDialogHeader>
                  <AlertDialogTitle>Iniciar Novo Turno</AlertDialogTitle>
                  <AlertDialogDescription>
                    Insira a quilometragem atual do seu veículo para começar.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                
                <FormField
                  control={startForm.control}
                  name="initialKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quilometragem Inicial (km)</FormLabel>
                      <FormControl>
                        <Input 
                            type="number" 
                            placeholder="Ex: 54321" 
                            {...field} 
                            value={field.value ?? ''} 
                            autoFocus 
                            className="text-[50px] h-auto text-center font-mono"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <AlertDialogFooter>
                  <AlertDialogCancel type="button" onClick={() => { setStartDialogOpen(false); startForm.reset({ initialKm: undefined }); }}>Cancelar</AlertDialogCancel>
                  <AlertDialogAction type="submit">Confirmar</AlertDialogAction>
                </AlertDialogFooter>
              </form>
            </Form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col items-center justify-center flex-grow p-4">
        <Card className={cn(
            "w-full max-w-sm text-center transition-colors",
            activeShift.isPaused && "bg-amber-100 dark:bg-amber-900/40 border-amber-500/50"
        )}>
          <CardHeader>
            <CardTitle className={cn(
                "flex items-center justify-center gap-2 text-2xl",
                activeShift.isPaused && "text-amber-800 dark:text-amber-300"
            )}>
              <Clock className={cn("w-7 h-7 text-primary", !activeShift.isPaused && "animate-pulse")} />
              {activeShift.isPaused ? "Turno Pausado" : "Turno em Andamento"}
            </CardTitle>
            <CardDescription className={cn(activeShift.isPaused && "text-amber-700 dark:text-amber-400")}>
              KM Inicial: <span className="font-semibold text-foreground">{activeShift.initialKm} km</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={cn(
                "text-7xl font-mono font-bold text-primary tabular-nums",
                activeShift.isPaused && "text-amber-500"
            )}>
              {formatTime(elapsedTime)}
            </div>
          </CardContent>
          <CardFooter className="flex-col space-y-2">
            {activeShift.isPaused ? (
                <Button size="lg" className="w-full" onClick={resumeShift}>
                    <PlayCircle className="mr-2 h-5 w-5" /> Retomar Turno
                </Button>
            ) : (
                <Button size="lg" variant="outline" className="w-full" onClick={pauseShift}>
                    <Pause className="mr-2 h-5 w-5" /> Pausar Turno
                </Button>
            )}
            <Button size="lg" variant="destructive" className="w-full" onClick={() => setEndDialogOpen(true)}>
              <Square className="mr-2 h-5 w-5" /> Encerrar Turno
            </Button>
          </CardFooter>
        </Card>
      </div>

      <AlertDialog open={isEndDialogOpen} onOpenChange={setEndDialogOpen}>
        <AlertDialogContent>
          <Form {...endForm}>
            <form onSubmit={endForm.handleSubmit(handleConfirmEnd)} className="space-y-4">
              <AlertDialogHeader>
                <AlertDialogTitle>Encerrar Turno</AlertDialogTitle>
                <AlertDialogDescription>
                  Insira a quilometragem final para calcular o total rodado.
                </AlertDialogDescription>
              </AlertDialogHeader>
              
              <FormField
                control={endForm.control}
                name="finalKm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quilometragem Final (km)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Ex: 54450" 
                        {...field} 
                        value={field.value ?? ''} 
                        autoFocus 
                        className="text-[50px] h-auto text-center font-mono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <AlertDialogFooter>
                <AlertDialogCancel type="button" onClick={() => { setEndDialogOpen(false); endForm.reset({ finalKm: activeShift.initialKm ?? undefined }); }}>Cancelar</AlertDialogCancel>
                <AlertDialogAction type="submit">Encerrar e Calcular</AlertDialogAction>
              </AlertDialogFooter>
            </form>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
