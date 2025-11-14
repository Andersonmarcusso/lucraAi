
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Wallet, ArrowUpRight, ArrowDownLeft, Briefcase, Hash, Pencil } from 'lucide-react';
import EarningsForm from './finance/earnings-form';
import ExpensesForm from './finance/expenses-form';
import type { Expense, Earning, ExpenseCategory, EarningSource } from '@/lib/types';
import { useEarnings, useExpenses } from '@/hooks/use-financials';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { formatRelative } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Separator } from '../ui/separator';
import { useProfile } from '@/hooks/use-profile';
import { z } from 'zod';
import ClientOnly from '@/components/client-only';
import ExpenseEditDialog from './finance/expense-edit-dialog';
import EarningEditDialog from './finance/earning-edit-dialog';
import { cn } from '@/lib/utils';

const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  fuel: 'Combustível',
  maintenance: 'Manutenção',
  food: 'Alimentação',
  rental: 'Locação',
  insurance_tax: 'Seguro/Taxas',
  other: 'Outros',
};

const EARNING_SOURCE_LABELS: Record<EarningSource, string> = {
    uber: 'Uber',
    '99': '99',
    indrive: 'inDrive',
    particular: 'Particular',
    other: 'Outro'
};


type Transaction = (Earning & { type: 'earning' }) | (Expense & { type: 'expense' });

const TransactionList = ({ transactions, onTransactionClick }: { transactions: Transaction[], onTransactionClick: (tx: Transaction) => void }) => {
    if (transactions.length === 0) {
        return <p className="text-center text-muted-foreground pt-8 h-60 flex items-center justify-center">Nenhum lançamento encontrado.</p>
    }

    return (
        <ScrollArea className="h-60">
            <div className="space-y-1 pr-4">
                {transactions.map((tx, index) => (
                    <React.Fragment key={tx.id}>
                    <div 
                        className="flex items-center gap-4 py-3 rounded-md -mx-2 px-2 cursor-pointer hover:bg-muted"
                        onClick={() => onTransactionClick(tx)}
                    >
                        <div className={`p-2 rounded-full ${tx.type === 'earning' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                            {tx.type === 'earning' ? <ArrowUpRight className="h-5 w-5 text-green-500" /> : <ArrowDownLeft className="h-5 w-5 text-red-500" />}
                        </div>
                        <div className="flex-1 space-y-1">
                            <p className="text-sm font-medium leading-none">{tx.description || (tx.type === 'earning' ? EARNING_SOURCE_LABELS[tx.source] : 'Despesa')}</p>
                            <div className='flex items-center gap-2 flex-wrap'>
                                <p className="text-xs text-muted-foreground capitalize">
                                  <ClientOnly>
                                      {formatRelative(new Date(tx.date), new Date(), { locale: ptBR })}
                                  </ClientOnly>
                                </p>
                                {tx.type === 'earning' && <Badge variant="secondary" className="capitalize text-xs font-normal"><Briefcase className="w-3 h-3 mr-1" />{EARNING_SOURCE_LABELS[tx.source]}</Badge>}
                                {tx.type === 'expense' && <Badge variant="secondary" className="capitalize text-xs font-normal">{EXPENSE_CATEGORY_LABELS[tx.category]}</Badge>}
                                {tx.type === 'earning' && tx.races && <Badge variant="secondary" className="capitalize text-xs font-normal"><Hash className="w-3 h-3 mr-1" />{tx.races} corridas</Badge>}
                            </div>
                        </div>
                        <div className={`ml-auto font-medium ${tx.type === 'earning' ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.type === 'earning' ? '+' : '-'} {tx.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </div>
                    </div>
                    {index < transactions.length - 1 && <Separator />}
                    </React.Fragment>
                ))}
            </div>
        </ScrollArea>
    )
}

// Re-defining a partial schema here for the form data type
const earningsFormSchema = z.object({
  amount: z.coerce.number().positive(),
  date: z.date(),
  source: z.enum(['uber', '99', 'indrive', 'particular', 'other']),
  description: z.string().optional(),
  races: z.coerce.number().int().min(1).optional(),
});
type EarningsFormData = z.infer<typeof earningsFormSchema>;

interface FinanceViewProps {
  onFormStateChange: (isActive: boolean) => void;
}

export default function FinanceView({ onFormStateChange }: FinanceViewProps) {
  const [view, setView] = useState<'main' | 'earnings' | 'expenses'>('main');
  const [transactionCount, setTransactionCount] = useState(0);
  const { earnings, addEarning, updateEarning, deleteEarning } = useEarnings();
  const { expenses, addExpense, updateExpense, deleteExpense } = useExpenses();
  
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [isEarningDialogOpen, setEarningDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    onFormStateChange(view !== 'main');
  }, [view, onFormStateChange]);

  const transactions = useMemo(() => {
    const combined = [
        ...earnings.map(e => ({ ...e, type: 'earning' as const })),
        ...expenses.map(e => ({ ...e, type: 'expense' as const })),
    ];
    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [earnings, expenses]);
  
  const handleTransactionSave = () => {
    const newCount = transactionCount + 1;
    setTransactionCount(newCount);
    // Show ad on odd-numbered transactions (1st, 3rd, 5th, etc.)
    if (newCount % 2 !== 0) {
        if (typeof window !== 'undefined' && window.Android && typeof window.Android.showInterstitialOnShiftEnd === 'function') {
            window.Android.showInterstitialOnShiftEnd();
        } else {
            window.dispatchEvent(new CustomEvent('showInterstitialAd'));
        }
    }
  }

  const handleSaveEarning = (data: EarningsFormData) => {
    const newEarning: Omit<Earning, 'id'> = { 
        amount: data.amount,
        date: data.date.toISOString(),
        source: data.source,
        description: data.description,
        races: data.races,
    };
    addEarning(newEarning);
    handleTransactionSave();
    setView('main');
  };

  const handleSaveExpense = (expense: Omit<Expense, 'id'>) => {
    addExpense(expense);
    handleTransactionSave();
    setView('main');
  };
  
  const handleTransactionClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    if (tx.type === 'earning') {
      setEarningDialogOpen(true);
    } else {
      setExpenseDialogOpen(true);
    }
  };

  if (view === 'earnings') {
    return <EarningsForm onSave={handleSaveEarning} onBack={() => setView('main')} />;
  }

  if (view === 'expenses') {
    return <ExpensesForm onSave={handleSaveExpense} onBack={() => setView('main')} />;
  }

  return (
    <>
      <div className="flex flex-col h-full justify-between">
        {/* Action Buttons Section */}
        <div className="flex-grow flex flex-col items-center justify-center p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4 w-full">
            <Card 
              className="w-full h-28 hover:bg-muted/60 cursor-pointer transition-colors shadow-lg hover:shadow-primary/20"
              onClick={() => setView('earnings')}
            >
              <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full gap-2">
                <div className="p-2 bg-green-500/10 rounded-full">
                    <DollarSign className="h-6 w-6 text-green-500" />
                </div>
                <h2 className="text-sm font-semibold">Adicionar Ganhos</h2>
              </CardContent>
            </Card>

            <Card 
              className="w-full h-28 hover:bg-muted/60 cursor-pointer transition-colors shadow-lg hover:shadow-primary/20"
              onClick={() => setView('expenses')}
            >
              <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full gap-2">
                 <div className="p-2 bg-red-500/10 rounded-full">
                    <Wallet className="h-6 w-6 text-red-500" />
                </div>
                <h2 className="text-sm font-semibold">Adicionar Despesas</h2>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Transaction History Section */}
        <div className="p-4">
          <Card>
              <CardHeader>
                  <CardTitle>Últimos Lançamentos</CardTitle>
                  <CardDescription>Seus ganhos e despesas mais recentes. Clique em um lançamento para editar.</CardDescription>
              </CardHeader>
              <CardContent>
                  <Tabs defaultValue="all">
                      <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="all">Todos</TabsTrigger>
                          <TabsTrigger value="earnings">Ganhos</TabsTrigger>
                          <TabsTrigger value="expenses">Despesas</TabsTrigger>
                      </TabsList>
                      <TabsContent value="all" className="pt-4">
                          <TransactionList transactions={transactions} onTransactionClick={handleTransactionClick} />
                      </TabsContent>
                      <TabsContent value="earnings" className="pt-4">
                          <TransactionList transactions={transactions.filter(t => t.type === 'earning')} onTransactionClick={handleTransactionClick} />
                      </TabsContent>
                      <TabsContent value="expenses" className="pt-4">
                          <TransactionList transactions={transactions.filter(t => t.type === 'expense')} onTransactionClick={handleTransactionClick} />
                      </TabsContent>
                  </Tabs>
              </CardContent>
          </Card>
        </div>
      </div>
      <ExpenseEditDialog
        isOpen={isExpenseDialogOpen}
        setIsOpen={setExpenseDialogOpen}
        expense={editingTransaction?.type === 'expense' ? editingTransaction : null}
        onSave={updateExpense}
        onDelete={deleteExpense}
       />
       <EarningEditDialog
        isOpen={isEarningDialogOpen}
        setIsOpen={setEarningDialogOpen}
        earning={editingTransaction?.type === 'earning' ? editingTransaction : null}
        onSave={updateEarning}
        onDelete={deleteEarning}
       />
    </>
  );
}
