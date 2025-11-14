
'use client';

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useProfile } from '@/hooks/use-profile';
import type { Goals } from '@/lib/types';
import { defaultGoals } from '@/lib/types';
import { Save } from 'lucide-react';
import React from 'react';

const goalTargetsSchema = z.object({
  earnings: z.coerce.number().min(0, 'Valor deve ser positivo.'),
  mileage: z.coerce.number().min(0, 'Valor deve ser positivo.'),
  hours: z.coerce.number().min(0, 'Valor deve ser positivo.'),
});

const goalsSchema = z.object({
  daily: goalTargetsSchema,
  weekly: goalTargetsSchema,
  monthly: goalTargetsSchema,
});

interface GoalSettingsDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function GoalSettingsDialog({ isOpen, setIsOpen }: GoalSettingsDialogProps) {
  const { profile, updateProfile } = useProfile();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof goalsSchema>>({
    resolver: zodResolver(goalsSchema),
    // Initialize with default and populate via useEffect
    defaultValues: defaultGoals, 
  });
  
  // Use effect to reset the form values when the dialog opens or profile changes
  React.useEffect(() => {
    if (profile && profile.goals) {
      form.reset(profile.goals);
    }
  }, [profile, isOpen, form]);


  const onSubmit = (values: z.infer<typeof goalsSchema>) => {
    updateProfile({ goals: values });
    toast({
      title: 'Metas salvas!',
      description: 'Suas metas foram atualizadas com sucesso.',
    });
    setIsOpen(false);
  };

  const renderGoalInputs = (period: 'daily' | 'weekly' | 'monthly') => (
    <div className="space-y-4 pt-4">
      <FormField
        control={form.control}
        name={`${period}.earnings`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Meta de Ganhos (R$)</FormLabel>
            <FormControl>
              <Input type="number" step="10" placeholder="Ex: 200" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${period}.mileage`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Meta de Quilometragem (km)</FormLabel>
            <FormControl>
              <Input type="number" step="10" placeholder="Ex: 150" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${period}.hours`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Meta de Horas (h)</FormLabel>
            <FormControl>
              <Input type="number" step="1" placeholder="Ex: 8" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Definir Metas</DialogTitle>
          <DialogDescription>
            Ajuste suas metas diárias, semanais e mensais para acompanhar seu progresso.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="daily">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="daily">Diárias</TabsTrigger>
                <TabsTrigger value="weekly">Semanais</TabsTrigger>
                <TabsTrigger value="monthly">Mensais</TabsTrigger>
              </TabsList>
              <TabsContent value="daily">
                {renderGoalInputs('daily')}
              </TabsContent>
              <TabsContent value="weekly">
                {renderGoalInputs('weekly')}
              </TabsContent>
              <TabsContent value="monthly">
                {renderGoalInputs('monthly')}
              </TabsContent>
            </Tabs>
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Metas
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
