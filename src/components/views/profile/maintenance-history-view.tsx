
'use client';

import { useMemo } from 'react';
import { ArrowLeft, History, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useExpenses } from '@/hooks/use-financials';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MaintenanceHistoryViewProps {
  onBack: () => void;
}

export default function MaintenanceHistoryView({ onBack }: MaintenanceHistoryViewProps) {
  const { expenses } = useExpenses();

  const maintenanceExpenses = useMemo(() => {
    return expenses
      .filter(expense => expense.category === 'maintenance')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses]);

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Histórico de Manutenção</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" /> Serviços Realizados
          </CardTitle>
          <CardDescription>
            Aqui está uma lista de todas as despesas de manutenção que você registrou.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {maintenanceExpenses.length > 0 ? (
            maintenanceExpenses.map((expense) => (
              <Card key={expense.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{expense.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(expense.date), 'dd/MM/yyyy', { locale: ptBR })}
                      {expense.odometer ? ` - ${expense.odometer.toLocaleString('pt-BR')} km` : ''}
                    </p>
                  </div>
                  <p className="font-bold text-red-500">
                    {expense.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
                {expense.notes && (
                    <p className="text-sm text-muted-foreground mt-2 pt-2 border-t border-border/50">
                        <span className='font-semibold'>Obs:</span> {expense.notes}
                    </p>
                )}
              </Card>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-48">
              <Wrench className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Nenhum serviço de manutenção registrado ainda.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Adicione despesas na categoria "Manutenção" para vê-las aqui.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
