'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, DollarSign, CalendarIcon, Briefcase, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { EarningSource } from '@/lib/types';

const earningsSchema = z.object({
  amount: z.coerce.number().positive('O valor deve ser maior que zero.'),
  date: z.date({
    required_error: 'A data do ganho é obrigatória.',
  }),
  source: z.enum(['uber', '99', 'indrive', 'particular', 'other'], {
    required_error: 'A fonte do ganho é obrigatória.',
  }),
  description: z.string().optional(),
  races: z.coerce.number().int().min(1, 'O número de corridas deve ser pelo menos 1.').optional(),
});

interface EarningsFormProps {
  onSave: (data: z.infer<typeof earningsSchema>) => void;
  onBack: () => void;
}

const earningSources: { value: EarningSource, label: string }[] = [
    { value: 'uber', label: 'Uber' },
    { value: '99', label: '99' },
    { value: 'indrive', label: 'inDrive' },
    { value: 'particular', label: 'Particular' },
    { value: 'other', label: 'Outro' },
]

export default function EarningsForm({ onSave, onBack }: EarningsFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof earningsSchema>>({
    resolver: zodResolver(earningsSchema),
    defaultValues: {
      amount: undefined,
      date: new Date(),
    },
  });

  const onSubmit = (values: z.infer<typeof earningsSchema>) => {
    onSave(values);
    toast({
      title: 'Ganho adicionado!',
      description: `R$ ${values.amount.toFixed(2)} adicionados aos seus ganhos.`,
    });
  };

  return (
    <div className="p-4 space-y-6">
        <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
        </Button>
        <Card>
            <CardHeader>
                <CardTitle>Adicionar Ganho</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Valor do Ganho (R$)</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="Ex: 150.75" {...field} value={field.value ?? ''} autoFocus />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="source"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel className="flex items-center gap-2"><Briefcase className="h-4 w-4" /> Fonte do Ganho</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione a plataforma" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {earningSources.map(source => (
                                        <SelectItem key={source.value} value={source.value}>{source.label}</SelectItem>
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
                                <FormLabel className="flex items-center gap-2"><Hash className="h-4 w-4" /> Número de Corridas (Opcional)</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="Ex: 15" {...field} value={field.value ?? ''} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descrição (Opcional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ex: Bônus de dinâmica" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Data do Ganho</FormLabel>
                                <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                        )}
                                    >
                                        {field.value ? (
                                        format(field.value, "PPP", { locale: ptBR })
                                        ) : (
                                        <span>Escolha uma data</span>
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
                        <Button type="submit" className="w-full" size="lg">
                            <DollarSign className="mr-2 h-5 w-5" /> Salvar Ganho
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  );
}
