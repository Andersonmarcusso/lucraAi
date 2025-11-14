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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Save, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { MaintenanceReminder, MaintenanceType } from '@/lib/types';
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

const reminderSchema = z.object({
  name: z.string().min(3, 'O nome do serviço é obrigatório.'),
  type: z.enum(['oil_change', 'tire_rotation'], {
    required_error: 'Selecione um tipo de serviço.',
  }),
  lastKm: z.coerce.number().min(0, 'A quilometragem deve ser um valor positivo.'),
  lastDate: z.date({
    required_error: 'A data da última manutenção é obrigatória.',
  }),
  intervalKm: z.coerce.number().min(0, 'O intervalo de km deve ser um valor positivo.'),
  intervalMonths: z.coerce.number().min(0, 'O intervalo de meses deve ser um valor positivo.'),
});

interface MaintenanceFormDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  reminder?: MaintenanceReminder | null;
  onSave: (data: Omit<MaintenanceReminder, 'id'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function MaintenanceFormDialog({ isOpen, setIsOpen, reminder, onSave, onDelete }: MaintenanceFormDialogProps) {
  const form = useForm<z.infer<typeof reminderSchema>>({
    resolver: zodResolver(reminderSchema),
    defaultValues: reminder
      ? { ...reminder, lastDate: new Date(reminder.lastDate) }
      : { name: '', lastKm: undefined, intervalKm: undefined, intervalMonths: undefined },
  });
  
  // Reset form when reminder changes
  React.useEffect(() => {
    if (isOpen) {
        form.reset(reminder
            ? { ...reminder, lastDate: new Date(reminder.lastDate) }
            : { name: '', lastKm: undefined, lastDate: undefined, intervalKm: undefined, intervalMonths: undefined, type: undefined }
        );
    }
  }, [isOpen, reminder, form]);


  const onSubmit = async (values: z.infer<typeof reminderSchema>) => {
    await onSave({ ...values, lastDate: values.lastDate.toISOString() });
    setIsOpen(false);
  };
  
  const handleDelete = async () => {
    if (reminder) {
        await onDelete(reminder.id);
        setIsOpen(false);
    }
  }

  const isEditing = !!reminder;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Lembrete' : 'Adicionar Novo Lembrete'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Atualize as informações do seu lembrete de manutenção.'
              : 'Cadastre um novo serviço para acompanhar.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Serviço</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Troca de óleo do motor" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Serviço</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="oil_change">Troca de Óleo</SelectItem>
                      <SelectItem value="tire_rotation">Rodízio de Pneus</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="lastKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Última KM</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Ex: 50000" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                    control={form.control}
                    name="lastDate"
                    render={({ field }) => (
                    <FormItem className="flex flex-col pt-2">
                        <FormLabel>Última Data</FormLabel>
                        <Popover>
                        <PopoverTrigger asChild>
                            <FormControl>
                            <Button
                                variant={"outline"}
                                className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                                )}
                            >
                                {field.value ? (
                                format(field.value, "PPP", { locale: ptBR })
                                ) : (
                                <span>Escolha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                            </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date()}
                            initialFocus
                            />
                        </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>
            
             <div className="grid grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="intervalKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Intervalo (km)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Ex: 10000" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="intervalMonths"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Intervalo (meses)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Ex: 6" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <DialogFooter className="pt-4">
                {isEditing && (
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
                                Esta ação não pode ser desfeita. O lembrete de manutenção será excluído permanentemente.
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
