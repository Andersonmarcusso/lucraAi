'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target, DollarSign, Route, Clock, Settings } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { useEarnings } from '@/hooks/use-financials';
import { useShifts } from '@/hooks/use-shifts';
import { isWithinInterval, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useGoals } from '@/hooks/use-goals';
import GoalSettingsDialog from './goals/goal-settings-dialog';
import { useProfile } from '@/hooks/use-profile';

const GoalProgress = ({ title, icon: Icon, current, target, unit, isTime = false }: { title: string; icon: React.ElementType; current: number; target: number; unit: string; isTime?: boolean }) => {
  const percentage = target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
  
  const formatCurrent = (val: number) => {
    if (isTime) {
      const hours = Math.floor(val);
      const minutes = Math.round((val - hours) * 60);
      return `${hours}h ${String(minutes).padStart(2, '0')}m`;
    }
    return val.toLocaleString('pt-BR', {minimumFractionDigits: unit === 'R$' ? 2 : 0, maximumFractionDigits: unit === 'R$' ? 2 : 0});
  }

  const formatTarget = (val: number) => {
    if (isTime) {
      return `${val}h`;
    }
    return val.toLocaleString('pt-BR');
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm font-medium">
        <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-muted-foreground" />
            <span>{title}</span>
        </div>
        <span>{`${formatCurrent(current)} / ${formatTarget(target)}${unit ? ` ${unit}` : ''}`}</span>
      </div>
      <Progress value={percentage} />
      <p className="text-right text-xs text-muted-foreground">{percentage}% atingido</p>
    </div>
  );
};

export default function GoalsView() {
  const { earnings } = useEarnings();
  const { shifts } = useShifts();
  const { goals } = useGoals();
  const { profile, loading: profileLoading } = useProfile();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const today = new Date();

  const calculateStats = (interval: {start: Date, end: Date}) => {
    const relevantEarnings = earnings.filter(e => isWithinInterval(new Date(e.date), interval));
    const relevantShifts = shifts.filter(s => s.endTime && isWithinInterval(new Date(s.endTime), interval));
    
    const currentEarnings = relevantEarnings.reduce((sum, e) => sum + e.amount, 0);
    const currentMileage = relevantShifts.reduce((sum, s) => sum + s.distance, 0);
    const currentHours = relevantShifts.reduce((sum, s) => sum + s.duration, 0) / 3600; // convert seconds to hours
    
    return { currentEarnings, currentMileage, currentHours };
  };

  const dailyInterval = { start: startOfDay(today), end: endOfDay(today) };
  const weeklyInterval = { start: startOfWeek(today, { locale: ptBR }), end: endOfWeek(today, { locale: ptBR }) };
  const monthlyInterval = { start: startOfMonth(today), end: endOfMonth(today) };

  const { currentEarnings: dailyEarnings, currentMileage: dailyMileage, currentHours: dailyHours } = calculateStats(dailyInterval);
  const { currentEarnings: weeklyEarnings, currentMileage: weeklyMileage, currentHours: weeklyHours } = calculateStats(weeklyInterval);
  const { currentEarnings: monthlyEarnings, currentMileage: monthlyMileage, currentHours: monthlyHours } = calculateStats(monthlyInterval);
  
  if (profileLoading || !profile) {
    return null; // Don't render anything until the profile is loaded
  }

  return (
    <>
      <div className="p-4 space-y-6">
        <h1 className="text-2xl font-bold text-center flex items-center justify-center gap-2">
          <Target className="w-7 h-7" /> Metas de Desempenho
        </h1>
        
        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily">Diário</TabsTrigger>
            <TabsTrigger value="weekly">Semanal</TabsTrigger>
            <TabsTrigger value="monthly">Mensal</TabsTrigger>
          </TabsList>
          
          <TabsContent value="daily" className="space-y-4 pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Progresso do Dia</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                  <GoalProgress title="Ganhos" icon={DollarSign} current={dailyEarnings} target={goals.daily.earnings} unit="R$" />
                  <GoalProgress title="Quilometragem" icon={Route} current={dailyMileage} target={goals.daily.mileage} unit="km" />
                  <GoalProgress title="Horas" icon={Clock} current={dailyHours} target={goals.daily.hours} unit="" isTime />
                  </CardContent>
              </Card>
          </TabsContent>

          <TabsContent value="weekly" className="space-y-4 pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Progresso da Semana</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                  <GoalProgress title="Ganhos" icon={DollarSign} current={weeklyEarnings} target={goals.weekly.earnings} unit="R$" />
                  <GoalProgress title="Quilometragem" icon={Route} current={weeklyMileage} target={goals.weekly.mileage} unit="km" />
                  <GoalProgress title="Horas" icon={Clock} current={weeklyHours} target={goals.weekly.hours} unit="" isTime />
                  </CardContent>
              </Card>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4 pt-4">
              <Card>
                  <CardHeader>
                      <CardTitle>Progresso do Mês</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                  <GoalProgress title="Ganhos" icon={DollarSign} current={monthlyEarnings} target={goals.monthly.earnings} unit="R$" />
                  <GoalProgress title="Quilometragem" icon={Route} current={monthlyMileage} target={goals.monthly.mileage} unit="km" />
                  <GoalProgress title="Horas" icon={Clock} current={monthlyHours} target={goals.monthly.hours} unit="" isTime />
                  </CardContent>
              </Card>
          </TabsContent>
        </Tabs>
        
        <div className="pt-2">
          <Button variant="outline" className="w-full" onClick={() => setIsSettingsOpen(true)}>
              <Settings className="mr-2 h-4 w-4" />
              Definir ou Ajustar Metas
          </Button>
        </div>

      </div>
      <GoalSettingsDialog isOpen={isSettingsOpen} setIsOpen={setIsSettingsOpen} />
    </>
  );
}
