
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
import { CalendarIcon, Save, Trash2, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Earning, EarningSource } from '@/lib/types';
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
import { Textarea } from '@/components/ui/textarea';

const earningSchema = z.object({
  amount: z.coerce.number().positive('O valor deve ser maior que zero.'),
  source: z.enum(['uber', '99', 'indrive', 'particular', 'other'], {
    required_error: 'A fonte é obrigatória.',
  }),
  date: z.date({
    required_error: 'A data é obrigatória.',
  }),
  description: z.string().optional(),
  races: z.coerce.number().int().min(1, 'O número de corridas deve ser pelo menos 1.').optional(),
});

type EarningFormData = z.infer<typeof earningSchema>;

interface EarningEditDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  earning: Earning | null;
  onSave: (id: string, data: Partial<Earning>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const earningSources: { value: EarningSource, label: string }[] = [
    { value: 'uber', label: 'Uber' },
    { value: '99', label: '99' },
    { value: 'indrive', label: 'inDrive' },
    { value: 'particular', label: 'Particular' },
    { value: 'other', label: 'Outro' },
]

export default function EarningEditDialog({ isOpen, setIsOpen, earning, onSave, onDelete }: EarningEditDialogProps) {
  const form = useForm<EarningFormData>({
    resolver: zodResolver(earningSchema),
  });
  
  React.useEffect(() => {
    if (earning) {
        form.reset({
            ...earning,
            date: new Date(earning.date),
        });
    }
  }, [isOpen, earning, form]);

  const onSubmit = async (values: EarningFormData) => {
    if (!earning) return;
    
    const dataToSave: Partial<Earning> = {
        ...values,
        date: values.date.toISOString(),
    };
    await onSave(earning.id, dataToSave);
    setIsOpen(false);
  };
  
  const handleDelete = async () => {
    if (earning) {
        await onDelete(earning.id);
        setIsOpen(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Ganho</DialogTitle>
          <DialogDescription>
            Ajuste os detalhes do seu ganho.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Valor (R$)</FormLabel>
                        <FormControl>
                            <Input type="number" step="0.01" {...field} value={field.value ?? ''} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                    <FormItem className="flex flex-col pt-2">
                        <FormLabel>Data</FormLabel>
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
                name="source"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Fonte</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione a fonte" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {earningSources.map(cat => (
                            <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                  control={form.control}
                  name="races"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Hash className="h-4 w-4" /> Corridas (Opcional)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} value={field.value ?? ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Bônus de dinâmica" {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4 sm:justify-between">
              <AlertDialog>
                  <AlertDialogTrigger asChild>
                      <Button type="button" variant="destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Excluir
                      </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                      <AlertDialogHeader>
                      <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                      <AlertDialogDescription>
                          Esta ação não pode ser desfeita. O ganho será excluído permanentemente.
                      </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Confirmar Exclusão</AlertDialogAction>
                      </AlertDialogFooter>
                  </AlertDialogContent>
              </AlertDialog>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Cancelar
                </Button>
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4" /> Salvar
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
