

'use client';

import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  format, 
  addDays, subDays, addWeeks, subWeeks, addMonths, subMonths, addYears, subYears, 
  startOfWeek, endOfWeek, isAfter, startOfDay, endOfDay, isWithinInterval, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, getWeekOfMonth, getISOWeek,
  startOfMonth, endOfMonth, startOfYear, endOfYear, differenceInDays
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingDown, TrendingUp, Hourglass, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Wallet, ArrowLeft, Percent, Landmark, LayoutDashboard, Route, Clock, Briefcase, Hash, Fuel, ArrowUpRight, ArrowDownLeft, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEarnings, useExpenses } from '@/hooks/use-financials';
import { useShifts } from '@/hooks/use-shifts';
import type { ExpenseCategory, Earning, Expense, Shift, EarningSource, Transaction } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import ExpenseEditDialog from './finance/expense-edit-dialog';


// --- HELPERS ---
const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];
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
const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
};


// --- Reusable Components ---
const KpiCard = ({ title, value, icon: Icon, description, formatAsCurrency = true, formatAsPercent = false, onClick }: { title:string; value: number; icon: React.ElementType; description: string, formatAsCurrency?: boolean, formatAsPercent?: boolean, onClick?: () => void }) => {
    const formattedValue = formatAsPercent
      ? `${value.toFixed(1)}%`
      : formatAsCurrency
        ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })
        : value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const cardClasses = cn("transition-colors", onClick && "cursor-pointer hover:bg-muted/60");

    return (
        <Card className={cardClasses} onClick={onClick}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-2 pb-1">
                <CardTitle className="text-xs font-medium truncate">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-2 pt-0">
                <div className="text-lg font-bold truncate">{formattedValue}</div>
                <p className="text-xs text-muted-foreground truncate">{description}</p>
            </CardContent>
        </Card>
    )
}

const SummaryCard = ({ title, value, icon: Icon, onClick }: { title: string; value: string; icon: React.ElementType; onClick?: () => void; }) => {
    const cardClasses = cn(onClick && "cursor-pointer hover:bg-muted/60 transition-colors");
    return (
        <Card className={cardClasses} onClick={onClick}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-2 pb-1">
                <CardTitle className="text-xs font-medium truncate">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-2 pt-0">
                <div className="text-lg font-bold truncate">{value}</div>
            </CardContent>
        </Card>
    );
}

const ComparisonChart = ({ data }: { data: any[] }) => (
    <Card>
        <CardHeader>
            <CardTitle>Ganhos vs. Despesas</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value}`} />
                        <Tooltip
                            cursor={{ fill: 'hsla(var(--primary), 0.1)' }}
                            contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                            formatter={(value: number) => `R$ ${value.toFixed(2)}`}
                        />
                        <Legend wrapperStyle={{fontSize: "0.8rem"}} />
                        <Bar dataKey="Ganhos" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Despesas" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </CardContent>
    </Card>
);


const BreakdownChart = ({ data, title }: { data: any[], title: string }) => (
    <Card>
        <CardHeader>
            <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="h-80 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={data} cx="50%" cy="50%" labelLine={false} outerRadius={100} dataKey="value" nameKey="name" stroke="hsl(var(--background))">
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                            formatter={(value: number, name: string) => [`R$ ${value.toFixed(2)}`, name]}
                        />
                        <Legend wrapperStyle={{fontSize: "0.8rem"}} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </CardContent>
    </Card>
);

const DateNavigator = ({
  period,
  date,
  setDate,
}: {
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  date: Date;
  setDate: (date: Date) => void;
}) => {
  const handlePrevious = () => {
    if (period === 'daily') setDate(subDays(date, 1));
    if (period === 'weekly') setDate(subWeeks(date, 1));
    if (period === 'monthly') setDate(subMonths(date, 1));
    if (period === 'yearly') setDate(subYears(date, 1));
  };

  const handleNext = () => {
    if (period === 'daily') setDate(addDays(date, 1));
    if (period === 'weekly') setDate(addWeeks(date, 1));
    if (period === 'monthly') setDate(addMonths(date, 1));
    if (period === 'yearly') setDate(addYears(date, 1));
  };

  const isNextDisabled = () => {
    const today = startOfDay(new Date());
    if (period === 'daily') return !isAfter(today, date);
    if (period === 'weekly') return !isAfter(startOfWeek(today, {locale: ptBR}), startOfWeek(date, {locale: ptBR}));
    if (period === 'monthly') return !isAfter(new Date(today.getFullYear(), today.getMonth()), new Date(date.getFullYear(), date.getMonth()));
    if (period === 'yearly') return date.getFullYear() >= today.getFullYear();
    return false;
  };

  const getLabel = () => {
    if (period === 'daily') return format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
    if (period === 'weekly') {
      const start = startOfWeek(date, { locale: ptBR });
      const end = endOfWeek(date, { locale: ptBR });
      if (start.getMonth() === end.getMonth()) {
        return `${format(start, 'd')} - ${format(end, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
      }
      return `${format(start, "d 'de' MMM", { locale: ptBR })} - ${format(end, "d 'de' MMM 'de' yyyy", { locale: ptBR })}`;
    }
    if (period === 'monthly') return format(date, "MMMM 'de' yyyy", { locale: ptBR });
    if (period === 'yearly') return format(date, 'yyyy');
  };

  return (
    <div className="flex items-center justify-between mb-4 p-2 rounded-lg bg-muted/50">
      <Button variant="ghost" size="icon" onClick={handlePrevious}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-[240px] md:w-[280px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span className="capitalize truncate">{getLabel()}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => d && setDate(d)}
            disabled={(d) => isAfter(d, new Date())}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      <Button variant="ghost" size="icon" onClick={handleNext} disabled={isNextDisabled()}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

type ViewState = 'dashboard' | 'gains_details' | 'costs' | 'fuel_costs' | 'gains_per_km' | 'balance_details' | 'gains_per_hour_details' | 'gains_per_race_details' | 'distance_details';
type PeriodState = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default function ReportsView() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [activePeriod, setActivePeriod] = useState<PeriodState>('daily');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { earnings } = useEarnings();
  const { expenses, updateExpense, deleteExpense } = useExpenses();
  const { shifts } = useShifts();
  
  const [isExpenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseDialogOpen(true);
  };

  const dailyPerformance = useMemo(() => {
    const dataByDay: Record<string, { date: Date; earnings: number; distance: number; duration: number }> = {};

    const allEntries = [...earnings, ...shifts];

    allEntries.forEach(entry => {
        const entryDate = startOfDay(new Date('startTime' in entry ? entry.startTime : entry.date));
        const dateKey = format(entryDate, 'yyyy-MM-dd');

        if (!dataByDay[dateKey]) {
            dataByDay[dateKey] = {
                date: entryDate,
                earnings: 0,
                distance: 0,
                duration: 0,
            };
        }

        if ('amount' in entry) { // It's an Earning
            dataByDay[dateKey].earnings += entry.amount;
        } else if ('distance' in entry) { // It's a Shift
            dataByDay[dateKey].distance += entry.distance;
            dataByDay[dateKey].duration += entry.duration;
        }
    });

    return Object.values(dataByDay)
        .filter(day => day.distance > 0 || day.earnings > 0)
        .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [earnings, shifts]);

  const reportData = useMemo(() => {
    const sortedShifts = [...shifts].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    
    const sortedFuelUps = expenses
      .filter(e => e.category === 'fuel' && e.odometer)
      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let costPerKmLastRefuel = 0;
    if (sortedFuelUps.length >= 2) {
        const lastFuelUp = sortedFuelUps[0];
        const secondToLastFuelUp = sortedFuelUps[1];
        const distance = (lastFuelUp.odometer ?? 0) - (secondToLastFuelUp.odometer ?? 0);
        if (distance > 0) {
            costPerKmLastRefuel = secondToLastFuelUp.amount / distance;
        }
    }

    const getSummary = (interval: {start: Date, end: Date}, isDaily: boolean = false) => {
      const filteredEarnings = earnings.filter(e => isWithinInterval(new Date(e.date), interval));
      const filteredShifts = sortedShifts.filter(s => s.endTime && isWithinInterval(new Date(s.endTime), interval));
      const filteredExpenses = expenses.filter(e => isWithinInterval(new Date(e.date), interval));
  
      const totalEarnings = filteredEarnings.reduce((sum, e) => sum + e.amount, 0);
      const totalDistance = filteredShifts.reduce((sum, s) => sum + s.distance, 0);
      const totalHours = filteredShifts.reduce((sum, s) => sum + s.duration, 0) / 3600;
      const totalRaces = filteredEarnings.reduce((sum, e) => sum + (e.races || 0), 0);
      const totalExpensesValue = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      let totalPersonalKm = 0;
      filteredShifts.forEach(currentShift => {
        // Find the index of the current shift in the master sorted list
        const currentIndex = sortedShifts.findIndex(s => s.id === currentShift.id);
        // If there's a previous shift in the master list
        if (currentIndex > 0) {
            const prevShift = sortedShifts[currentIndex - 1];
            const kmDifference = currentShift.initialKm - prevShift.finalKm;
            if (kmDifference > 0) {
                totalPersonalKm += kmDifference;
            }
        }
      });
      
      let balance = totalEarnings - totalExpensesValue;
      const estimatedFuelCost = costPerKmLastRefuel > 0 ? costPerKmLastRefuel * totalDistance : 0;
      
      if (isDaily) {
        const otherExpensesToday = filteredExpenses
            .filter(e => e.category !== 'fuel')
            .reduce((sum, e) => sum + e.amount, 0);
        balance = totalEarnings - estimatedFuelCost - otherExpensesToday;
      }
      
      const earningsPerHour = totalHours > 0 ? totalEarnings / totalHours : 0;
      const earningsPerRace = totalRaces > 0 ? totalEarnings / totalRaces : 0;
      const earningsPerKm = totalDistance > 0 ? totalEarnings / totalDistance : 0;
      const costPerKm = totalDistance > 0 ? totalExpensesValue / totalDistance : 0;
  
      const expenseBreakdown = Object.entries(
        filteredExpenses.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + e.amount;
          return acc;
        }, {} as Record<ExpenseCategory, number>)
      ).map(([name, value]) => ({ name: EXPENSE_CATEGORY_LABELS[name as ExpenseCategory], value }));
  
      const earningsBreakdown = Object.entries(
        filteredEarnings.reduce((acc, e) => {
          acc[e.source] = (acc[e.source] || 0) + e.amount;
          return acc;
        }, {} as Record<EarningSource, number>)
      ).map(([name, value]) => ({ name: EARNING_SOURCE_LABELS[name as EarningSource], value }));
  
      return { 
        earnings: totalEarnings, 
        expenses: totalExpensesValue, 
        balance, 
        expenseBreakdown,
        earningsBreakdown,
        earningsList: filteredEarnings.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        expensesList: filteredExpenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        shiftsList: filteredShifts.sort((a,b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime()),
        transactions: [...filteredEarnings.map(e => ({...e, type: 'earning' as const})), ...filteredExpenses.map(e => ({...e, type: 'expense' as const}))].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        totalDistance,
        totalHours,
        totalRaces,
        totalPersonalKm,
        earningsPerKm,
        earningsPerHour,
        earningsPerRace,
        costPerKm,
        costPerKmLastRefuel,
        estimatedFuelCost,
      };
    };
  
    const daily = getSummary({start: startOfDay(currentDate), end: endOfDay(currentDate)}, true);
    const weekly = getSummary({start: startOfWeek(currentDate, { locale: ptBR }), end: endOfWeek(currentDate, { locale: ptBR })});
    const monthly = getSummary({start: startOfMonth(currentDate), end: endOfMonth(currentDate)});
    const yearly = getSummary({start: startOfYear(currentDate), end: endOfYear(currentDate)});

    const weeklyComparison = eachDayOfInterval({start: startOfWeek(currentDate, { locale: ptBR }), end: endOfWeek(currentDate, { locale: ptBR })}).map(day => {
      const dayData = getSummary({ start: startOfDay(day), end: endOfDay(day) });
      return { name: format(day, 'EEE', { locale: ptBR }), Ganhos: dayData.earnings, Despesas: dayData.expenses };
    });
  
    const monthlyComparison = eachWeekOfInterval({start: startOfMonth(currentDate), end: endOfMonth(currentDate)}, { weekStartsOn: 1 }).map(weekStart => {
      const weekData = getSummary({ start: weekStart, end: endOfWeek(weekStart, { locale: ptBR }) });
      return { name: `Sem ${getISOWeek(weekStart)}`, Ganhos: weekData.earnings, Despesas: weekData.expenses };
    });
  
    const yearlyComparison = eachMonthOfInterval({start: startOfYear(currentDate), end: endOfYear(currentDate)}).map(monthStart => {
      const monthData = getSummary({ start: monthStart, end: endOfMonth(monthStart) });
      return { name: format(monthStart, 'MMM', { locale: ptBR }), Ganhos: monthData.earnings, Despesas: monthData.expenses };
    });
  
    return {
      daily,
      weekly: { ...weekly, comparison: weeklyComparison },
      monthly: { ...monthly, comparison: monthlyComparison },
      yearly: { ...yearly, comparison: yearlyComparison },
    };
  }, [currentDate, earnings, expenses, shifts]);

  const hasData = useMemo(() => earnings.length > 0 || expenses.length > 0, [earnings, expenses]);

  const renderEmptyState = (
     <div className="flex flex-col items-center justify-center text-center p-8 space-y-4 h-full min-h-96">
        <BarChart3 className="w-16 h-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Sem dados para exibir</h2>
        <p className="text-muted-foreground">
            Comece a adicionar seus ganhos e despesas na aba "Financeiro" para ver seus relatórios.
        </p>
    </div>
  )

  const handleSetView = (view: ViewState, period: PeriodState) => {
    setActivePeriod(period);
    setView(view);
  }

  const renderDashboardContent = (period: PeriodState) => {
    const data = reportData[period];
    const hours = Math.floor(data.totalHours);
    const minutes = Math.floor((data.totalHours - hours) * 60);
    const formattedTime = `${hours}h ${String(minutes).padStart(2, '0')}m`;
    
    const costPerKmTitle = period === 'daily' ? "Custo/KM (Últ. Abastec.)" : "Custo/KM";
    const costPerKmValue = period === 'daily' ? data.costPerKmLastRefuel : data.costPerKm;
    const costPerKmDescription = period === 'daily' ? "Baseado nos 2 últimos abastec." : "Custo médio no período";
    const profitTitle = period === 'daily' ? "Lucro Estimado (Dia)" : "Lucro Líquido";
    const profitDescription = period === 'daily' ? "Ganhos - custos estimados" : "Ganhos - custos";

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <KpiCard title="Ganhos Brutos" value={data.earnings} icon={TrendingUp} description={`No período`} onClick={() => handleSetView('gains_details', period)} />
                {period === 'daily' && <KpiCard title="Custo Combust. Estimado" value={data.estimatedFuelCost} icon={Fuel} description={`${data.totalDistance.toFixed(1)} km rodados`} onClick={() => handleSetView('fuel_costs', period)} />}
                <KpiCard title={profitTitle} value={data.balance} icon={Landmark} description={profitDescription} onClick={() => handleSetView('balance_details', period)} />
                <KpiCard title="Ganhos/Hora" value={data.earningsPerHour} icon={Hourglass} description="Faturamento por hora" onClick={() => handleSetView('gains_per_hour_details', period)} />
                <KpiCard title={costPerKmTitle} value={costPerKmValue} icon={TrendingDown} description={costPerKmDescription} onClick={() => handleSetView('fuel_costs', period)} />
                <KpiCard title="Ganhos/KM" value={data.earningsPerKm} icon={Route} description="Faturamento por km" onClick={() => handleSetView('gains_per_km', period)} />
                <KpiCard title="Ganhos/Corrida" value={data.earningsPerRace} icon={Hash} description={`${data.totalRaces} corridas`} onClick={() => handleSetView('gains_per_race_details', period)} />
                <SummaryCard title="KM de Trabalho" value={`${data.totalDistance.toFixed(1)} km`} icon={Route} onClick={() => handleSetView('distance_details', period)} />
                <SummaryCard title="KM Pessoal" value={`${data.totalPersonalKm.toFixed(1)} km`} icon={Route} />
                <SummaryCard title="Tempo Total" value={formattedTime} icon={Clock} onClick={() => handleSetView('gains_per_hour_details', period)} />
                <KpiCard title="Total Despesas" value={data.expenses} icon={TrendingDown} description="Custo total no período" onClick={() => handleSetView('costs', period)} />
            </div>

            <div className="space-y-4">
                {period !== 'daily' && 'comparison' in data && data.comparison && <ComparisonChart data={data.comparison} />}
                {period === 'daily' && (
                    <Card className="flex flex-col items-center justify-center min-h-[424px]">
                        <CardHeader><CardTitle>Resumo Diário</CardTitle></CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground text-center">O gráfico de Ganhos vs. Despesas está disponível<br/> nas visualizações semanal, mensal e anual.</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
  }

  const PageTitle = ({ title, icon: Icon, colorClass, onBack }: { title: string; icon: React.ElementType; colorClass?: string; onBack: () => void; }) => (
    <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className={cn("text-2xl font-bold flex items-center gap-2", colorClass)}>
            <Icon className="w-7 h-7" /> {title}
        </h1>
    </div>
  );

  const mainViewContent = (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold text-center flex items-center justify-center gap-2">
        <LayoutDashboard className="w-7 h-7" /> Relatórios
      </h1>
      {!hasData ? renderEmptyState : (
        <Tabs defaultValue="daily" className="w-full" onValueChange={(value) => setActivePeriod(value as PeriodState)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="daily">Hoje</TabsTrigger>
            <TabsTrigger value="weekly">Semana</TabsTrigger>
            <TabsTrigger value="monthly">Mês</TabsTrigger>
            <TabsTrigger value="yearly">Ano</TabsTrigger>
          </TabsList>
          <TabsContent value="daily" className="pt-4">
            <DateNavigator period="daily" date={currentDate} setDate={setCurrentDate} />
            {renderDashboardContent('daily')}
          </TabsContent>
          <TabsContent value="weekly" className="pt-4">
            <DateNavigator period="weekly" date={currentDate} setDate={setCurrentDate} />
            {renderDashboardContent('weekly')}
          </TabsContent>
          <TabsContent value="monthly" className="pt-4">
            <DateNavigator period="monthly" date={currentDate} setDate={setCurrentDate} />
            {renderDashboardContent('monthly')}
          </TabsContent>
          <TabsContent value="yearly" className="pt-4">
            <DateNavigator period="yearly" date={currentDate} setDate={setCurrentDate} />
            {renderDashboardContent('yearly')}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
  
  if (view === 'dashboard') {
    return mainViewContent;
  }
  
  if (view === 'gains_details') {
    const periodData = reportData[activePeriod];
    return (
      <div className="p-4 space-y-6">
        <PageTitle title="Relatório de Ganhos" icon={TrendingUp} colorClass="text-green-500" onBack={() => setView('dashboard')} />
        <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
        <SummaryCard title={`Ganhos (${activePeriod})`} value={`R$ ${periodData.earnings.toFixed(2)}`} icon={TrendingUp} />
        <BreakdownChart data={periodData.earningsBreakdown} title="Ganhos por Plataforma" />
        <Card>
            <CardHeader><CardTitle>Histórico de Ganhos do Período</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Corridas</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {periodData.earningsList.map((tx) => (
                        <TableRow key={tx.id}>
                        <TableCell>
                            <p>{tx.description || EARNING_SOURCE_LABELS[tx.source]}</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(tx.date), 'dd/MM/yy', { locale: ptBR })} - <Badge variant="secondary" className="capitalize text-xs">{EARNING_SOURCE_LABELS[tx.source]}</Badge></p>
                        </TableCell>
                        <TableCell>{tx.races || '-'}</TableCell>
                        <TableCell className="text-right font-medium text-green-500">R$ {tx.amount.toFixed(2)}</TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'costs') {
      const periodData = reportData[activePeriod];
      return (
        <>
        <div className="p-4 space-y-6">
            <PageTitle title="Relatório de Custos" icon={TrendingDown} colorClass="text-red-500" onBack={() => setView('dashboard')} />
            <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
            <SummaryCard title={`Despesas (${activePeriod})`} value={`R$ ${periodData.expenses.toFixed(2)}`} icon={TrendingDown} />
            <BreakdownChart data={periodData.expenseBreakdown} title="Despesas por Categoria" />
            <Card>
                <CardHeader><CardTitle>Histórico de Despesas do Período</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Descrição</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead className="w-[50px]">Ações</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {periodData.expensesList.map((tx) => (
                            <TableRow key={tx.id}>
                            <TableCell>
                                <p>{tx.description}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(tx.date), 'dd/MM/yy', { locale: ptBR })} - <Badge variant="secondary" className="capitalize text-xs">{EXPENSE_CATEGORY_LABELS[tx.category]}</Badge></p>
                            </TableCell>
                            <TableCell className="text-right font-medium text-red-500">R$ {tx.amount.toFixed(2)}</TableCell>
                            <TableCell>
                                <Button variant="ghost" size="icon" onClick={() => handleEditExpense(tx)}>
                                    <Pencil className="w-4 h-4" />
                                </Button>
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <ExpenseEditDialog
            isOpen={isExpenseDialogOpen}
            setIsOpen={setExpenseDialogOpen}
            expense={editingExpense}
            onSave={updateExpense}
            onDelete={deleteExpense}
        />
        </>
      );
  }
  
  if (view === 'fuel_costs') {
    const fuelExpenses = expenses
      .filter(e => e.category === 'fuel' && e.odometer)
      .sort((a, b) => (a.odometer ?? 0) - (b.odometer ?? 0));
      
    const fuelReportRows = fuelExpenses.map((expense, index) => {
        let distance = 0;
        let costPerKm = 0;
        let currentAmount = expense.amount;
        if (index > 0) {
            const prevExpense = fuelExpenses[index-1];
            distance = (expense.odometer ?? 0) - (prevExpense.odometer ?? 0);
            if (distance > 0) {
                costPerKm = currentAmount / distance;
            }
        }
        return { ...expense, costPerKm, currentAmount, distance };
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());


    const totalFuelCost = expenses.filter(e => e.category === 'fuel').reduce((sum, e) => sum + e.amount, 0);
    const totalKmAllShifts = shifts.reduce((sum, s) => sum + s.distance, 0);
    const overallCostPerKm = totalKmAllShifts > 0 ? totalFuelCost / totalKmAllShifts : 0;

    return (
    <div className="p-4 space-y-6">
        <PageTitle title="Análise de Combustível" icon={Fuel} colorClass="text-amber-500" onBack={() => setView('dashboard')} />
        <div className="grid grid-cols-3 gap-2">
            <SummaryCard title="Custo Total" value={totalFuelCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={Wallet} />
            <SummaryCard title="KM Total Rodado" value={`${totalKmAllShifts.toFixed(1)} km`} icon={Route} />
            <SummaryCard title="Custo Médio/KM" value={overallCostPerKm.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={TrendingDown} />
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Histórico de Abastecimentos</CardTitle>
                <CardDescription>O cálculo usa o valor do abastecimento atual dividido pela distância percorrida desde o abastecimento anterior.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead className="text-right">Cálculo de Custo por KM</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fuelReportRows.map((expense, index) => (
                            <TableRow key={expense.id}>
                                <TableCell>{format(new Date(expense.date), 'dd/MM/yy', { locale: ptBR })}</TableCell>
                                <TableCell className="font-mono text-xs text-right whitespace-nowrap">
                                    {expense.costPerKm > 0 ? (
                                        <span>
                                            <span className="text-red-500">{expense.currentAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                            <span className="text-muted-foreground"> / {expense.distance.toFixed(1)} km = </span>
                                            <span className="font-semibold">{expense.costPerKm.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/km</span>
                                        </span>
                                    ) : (
                                        <span className="text-muted-foreground">Aguardando próximo abastecimento para calcular</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
    )
  }

  if (view === 'gains_per_km') {
    return (
    <div className="p-4 space-y-6 h-full flex flex-col">
        <PageTitle title="Histórico de Ganhos por KM" icon={Route} colorClass="text-blue-500" onBack={() => setView('dashboard')} />
        <Card className="flex-1 flex flex-col">
            <CardHeader>
                <CardTitle>Desempenho Diário</CardTitle>
                <CardDescription>Compare seus ganhos por KM em diferentes dias de trabalho.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 -mt-2">
                <ScrollArea className="h-[calc(100vh-18rem)]">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Data</TableHead>
                                <TableHead>Ganhos (R$)</TableHead>
                                <TableHead>Duração</TableHead>
                                <TableHead>Distância</TableHead>
                                <TableHead className="text-right">Ganhos/KM</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {dailyPerformance.map(day => {
                                const earningsPerKm = day.distance > 0 ? day.earnings / day.distance : 0;
                                return (
                                <TableRow key={day.date.toISOString()}>
                                    <TableCell>{format(day.date, 'dd/MM/yy', { locale: ptBR })}</TableCell>
                                    <TableCell>{day.earnings.toFixed(2)}</TableCell>
                                    <TableCell>{formatDuration(day.duration)}</TableCell>
                                    <TableCell>{day.distance.toFixed(1)} km</TableCell>
                                    <TableCell className="text-right font-medium">{earningsPerKm.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                                </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </CardContent>
        </Card>
    </div>
    )
  }

  if (view === 'balance_details') {
    const periodData = reportData[activePeriod];
    const balanceColor = periodData.balance >= 0 ? 'text-green-500' : 'text-red-500';
    return (
      <div className="p-4 space-y-6">
        <PageTitle title="Extrato do Período" icon={Landmark} colorClass="text-primary" onBack={() => setView('dashboard')} />
        <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
        
        <div className="grid grid-cols-3 gap-2">
            <SummaryCard title="Total de Ganhos" value={periodData.earnings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={TrendingUp} />
            <SummaryCard title="Total de Despesas" value={periodData.expenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={TrendingDown} />
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 p-2 pb-1">
                    <CardTitle className="text-xs font-medium truncate">Lucro Líquido</CardTitle>
                    <Landmark className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="p-2 pt-0">
                    <div className={cn("text-lg font-bold truncate", balanceColor)}>{periodData.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader><CardTitle>Extrato Detalhado</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {periodData.transactions.map((tx) => (
                        <TableRow key={`${tx.type}-${tx.id}`}>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                {tx.type === 'earning' ? <ArrowUpRight className="h-4 w-4 text-green-500 shrink-0" /> : <ArrowDownLeft className="h-4 w-4 text-red-500 shrink-0" />}
                                <div>
                                    <p>{tx.description || (tx.type === 'earning' ? EARNING_SOURCE_LABELS[tx.source] : EXPENSE_CATEGORY_LABELS[tx.category])}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(tx.date), 'dd/MM/yy, p', { locale: ptBR })}</p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell className={`text-right font-medium ${tx.type === 'earning' ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.type === 'earning' ? '+' : '-'} {tx.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'gains_per_hour_details') {
    const periodData = reportData[activePeriod];
    const formattedTime = formatDuration(periodData.totalHours * 3600);
    return (
      <div className="p-4 space-y-6">
        <PageTitle title="Relatório de Ganhos por Hora" icon={Hourglass} colorClass="text-purple-500" onBack={() => setView('dashboard')} />
        <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
        
        <div className="grid grid-cols-3 gap-2">
            <SummaryCard title="Total de Ganhos" value={periodData.earnings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={TrendingUp} />
            <SummaryCard title="Total de Horas" value={formattedTime} icon={Clock} />
            <SummaryCard title="Ganhos/Hora" value={periodData.earningsPerHour.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={Hourglass} />
        </div>

        <Card>
            <CardHeader><CardTitle>Histórico de Turnos do Período</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Duração</TableHead>
                        <TableHead className="text-right">Distância</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {periodData.shiftsList.map((shift) => (
                        <TableRow key={shift.id}>
                            <TableCell>
                                <p>{format(new Date(shift.startTime), 'dd/MM/yy', { locale: ptBR })}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(shift.startTime), 'p', { locale: ptBR })} - {format(new Date(shift.endTime), 'p', { locale: ptBR })}</p>
                            </TableCell>
                            <TableCell className="font-medium">{formatDuration(shift.duration)}</TableCell>
                            <TableCell className="text-right">{shift.distance.toFixed(1)} km</TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'gains_per_race_details') {
    const periodData = reportData[activePeriod];
    const earningsWithRaces = periodData.earningsList.filter(e => e.races && e.races > 0);
    return (
      <div className="p-4 space-y-6">
        <PageTitle title="Relatório de Ganhos por Corrida" icon={Hash} colorClass="text-cyan-500" onBack={() => setView('dashboard')} />
        <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
        
        <div className="grid grid-cols-3 gap-2">
            <SummaryCard title="Total de Ganhos" value={periodData.earnings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={TrendingUp} />
            <SummaryCard title="Total de Corridas" value={`${periodData.totalRaces}`} icon={Hash} />
            <SummaryCard title="Ganhos/Corrida" value={periodData.earningsPerRace.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={Hash} />
        </div>

        <Card>
            <CardHeader><CardTitle>Histórico de Ganhos com Corridas</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Fonte</TableHead>
                        <TableHead>Corridas</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {earningsWithRaces.map((earning) => (
                        <TableRow key={earning.id}>
                            <TableCell>
                                {format(new Date(earning.date), 'dd/MM/yy', { locale: ptBR })}
                            </TableCell>
                            <TableCell>
                               <Badge variant="secondary" className="capitalize text-xs">{EARNING_SOURCE_LABELS[earning.source]}</Badge>
                            </TableCell>
                            <TableCell className="font-medium">{earning.races}</TableCell>
                            <TableCell className="text-right text-green-500 font-medium">{earning.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'distance_details') {
    const periodData = reportData[activePeriod];
    const formattedTime = formatDuration(periodData.totalHours * 3600);
    return (
      <div className="p-4 space-y-6">
        <PageTitle title="Relatório de Distância" icon={Route} colorClass="text-blue-500" onBack={() => setView('dashboard')} />
        <DateNavigator period={activePeriod} date={currentDate} setDate={setCurrentDate} />
        
        <div className="grid grid-cols-2 gap-2">
            <SummaryCard title="Distância Total" value={`${periodData.totalDistance.toFixed(1)} km`} icon={Route} />
            <SummaryCard title="Tempo Total" value={formattedTime} icon={Clock} />
        </div>

        <Card>
            <CardHeader><CardTitle>Histórico de Turnos do Período</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Duração</TableHead>
                        <TableHead className="text-right">Distância</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {periodData.shiftsList.map((shift) => (
                        <TableRow key={shift.id}>
                            <TableCell>
                                <p>{format(new Date(shift.startTime), 'dd/MM/yy', { locale: ptBR })}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(shift.startTime), 'p', { locale: ptBR })} - {format(new Date(shift.endTime), 'p', { locale: ptBR })}</p>
                            </TableCell>
                            <TableCell className="font-medium">{formatDuration(shift.duration)}</TableCell>
                            <TableCell className="text-right">{shift.distance.toFixed(1)} km</TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}

