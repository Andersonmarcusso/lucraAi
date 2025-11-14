'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Save, Trash2 } from 'lucide-react';
import type { Shift } from '@/lib/types';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from '@/components/ui/alert-dialog';

const shiftSchema = z.object({
  startTime: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Data/hora de início inválida." }),
  endTime: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Data/hora de fim inválida." }),
  initialKm: z.coerce.number().min(0, 'A quilometragem deve ser um valor positivo.'),
  finalKm: z.coerce.number().min(0, 'A quilometragem deve ser um valor positivo.'),
}).refine(data => new Date(data.endTime) > new Date(data.startTime), {
  message: 'A hora final deve ser posterior à hora inicial.',
  path: ['endTime'],
}).refine(data => data.finalKm >= data.initialKm, {
  message: 'A KM final deve ser maior ou igual à KM inicial.',
  path: ['finalKm'],
});

type ShiftFormData = z.infer<typeof shiftSchema>;

interface ShiftEditDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  shift: Shift | null;
  onSave: (shiftId: string, data: Partial<Shift>) => Promise<boolean>;
  onDelete: (shiftId: string) => void;
}

// Helper para formatar a data ISO para o input datetime-local
const toDateTimeLocal = (isoString: string) => {
    const date = new Date(isoString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
};

export default function ShiftEditDialog({ isOpen, setIsOpen, shift, onSave, onDelete }: ShiftEditDialogProps) {
  const form = useForm<ShiftFormData>({
    resolver: zodResolver(shiftSchema),
  });
  
  React.useEffect(() => {
    if (shift) {
        form.reset({
            startTime: toDateTimeLocal(shift.startTime),
            endTime: toDateTimeLocal(shift.endTime),
            initialKm: shift.initialKm,
            finalKm: shift.finalKm,
        });
    }
  }, [isOpen, shift, form]);

  const onSubmit = async (values: ShiftFormData) => {
    if (!shift) return;

    // Converte de volta para ISO string UTC
    const dataToSave: Partial<Shift> = {
        startTime: new Date(values.startTime).toISOString(),
        endTime: new Date(values.endTime).toISOString(),
        initialKm: values.initialKm,
        finalKm: values.finalKm,
    };

    const success = await onSave(shift.id, dataToSave);
    if (success) {
      setIsOpen(false);
    }
  };
  
  const handleDelete = () => {
    if (shift) {
        onDelete(shift.id);
        setIsOpen(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Turno</DialogTitle>
          <DialogDescription>
            Ajuste os detalhes do seu turno. A duração e a distância serão recalculadas.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
             <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Início do Turno</FormLabel>
                    <FormControl>
                        <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Fim do Turno</FormLabel>
                    <FormControl>
                        <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="initialKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>KM Inicial</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="finalKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>KM Final</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <DialogFooter className="pt-4">
                {shift && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button type="button" variant="destructive" className="mr-auto">
                                <Trash2 className="mr-2 h-4 w-4" /> Excluir
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita. O turno será excluído permanentemente do seu histórico.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Confirmar Exclusão</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" /> Salvar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
