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
import type { Vehicle } from '@/lib/types';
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

const vehicleSchema = z.object({
  model: z.string().min(2, 'O modelo do carro é obrigatório.'),
  plate: z.string().min(7, 'A placa é obrigatória.'),
  currentKm: z.coerce.number().min(0, 'A quilometragem deve ser um valor positivo.'),
});

type VehicleFormData = z.infer<typeof vehicleSchema>;

interface VehicleFormDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  vehicle?: Vehicle | null;
  onSave: (data: VehicleFormData, vehicleId?: string) => void;
  onDelete?: (vehicleId: string) => void;
}

export default function VehicleFormDialog({ isOpen, setIsOpen, vehicle, onSave, onDelete }: VehicleFormDialogProps) {
  const form = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema),
  });
  
  React.useEffect(() => {
    if (isOpen) {
        form.reset(vehicle ?? { model: '', plate: '', currentKm: undefined });
    }
  }, [isOpen, vehicle, form]);

  const onSubmit = (values: VehicleFormData) => {
    onSave(values, vehicle?.id);
    setIsOpen(false);
  };
  
  const handleDelete = () => {
    if (vehicle && onDelete) {
        onDelete(vehicle.id);
        setIsOpen(false);
    }
  }

  const isEditing = !!vehicle;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Veículo' : 'Adicionar Novo Veículo'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Atualize os dados do seu veículo.' : 'Cadastre um novo veículo em sua garagem.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Modelo do Veículo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Chevrolet Onix" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="plate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Placa</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: BRA2E19" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currentKm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quilometragem Atual</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Ex: 55123" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
                {isEditing && onDelete && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button type="button" variant="destructive" className="mr-auto" disabled={!!vehicle?.isCurrent}>
                                <Trash2 className="mr-2 h-4 w-4" /> Excluir
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Você não pode excluir o veículo que está em uso no momento.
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
