
'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LayoutDashboard, Users, BarChart, Settings, Loader2 } from 'lucide-react';
import { useAdminData } from '@/hooks/use-admin-data';
import { SETTINGS_COUNT } from "@/lib/admin-config";
import { useMemo } from 'react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const NewUsersChart = ({ users }: { users: ReturnType<typeof useAdminData>['users'] }) => {
    const data = useMemo(() => {
        const last7Days = Array.from({ length: 7 }).map((_, i) => {
            const date = subDays(new Date(), i);
            return {
                date: startOfDay(date),
                name: format(date, 'dd/MM', { locale: ptBR }),
                total: 0,
            };
        }).reverse();

        users.forEach(user => {
            if (user.createdAt) {
                const signupDate = startOfDay(new Date(user.createdAt));
                const dayEntry = last7Days.find(d => d.date.getTime() === signupDate.getTime());
                if (dayEntry) {
                    dayEntry.total += 1;
                }
            }
        });
        return last7Days;

    }, [users]);

    return (
        <ResponsiveContainer width="100%" height={256}>
            <RechartsBarChart data={data}>
                <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                />
                <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                    labelStyle={{ fontWeight: 'bold' }}
                    formatter={(value) => [`${value} novo(s) usuário(s)`, null]}
                />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Novos Usuários" />
            </RechartsBarChart>
        </ResponsiveContainer>
    );
};


export default function AdminDashboardPage() {
  const { users, loading: adminDataLoading } = useAdminData();
  
  if (adminDataLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/users">
              <Card className="hover:border-primary hover:-translate-y-1 transition-transform">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{users.length}</div>
                      <p className="text-xs text-muted-foreground">Total de usuários cadastrados.</p>
                  </CardContent>
              </Card>
            </Link>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Relatórios Gerados</CardTitle>
                    <BarChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">0</div>
                    <p className="text-xs text-muted-foreground">Relatórios serão contabilizados em breve.</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Configurações</CardTitle>
                    <Settings className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+{SETTINGS_COUNT}</div>
                    <p className="text-xs text-muted-foreground">Parâmetros globais disponíveis.</p>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Visão Geral de Novos Usuários</CardTitle>
                <CardDescription>Novos cadastros nos últimos 7 dias.</CardDescription>
            </CardHeader>
            <CardContent>
                <NewUsersChart users={users} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
