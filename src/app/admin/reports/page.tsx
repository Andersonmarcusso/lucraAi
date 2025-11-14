
'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, PieChart, Loader2 } from 'lucide-react';
import { useAdminData } from '@/hooks/use-admin-data';

export default function AdminReportsPage() {
  const { users, loading } = useAdminData();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Relatórios de Atividade</h2>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Métricas de Engajamento</CardTitle>
          <CardDescription>
            Visão geral da atividade e uso do seu aplicativo, respeitando a privacidade do usuário.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/users">
            <Card className="hover:border-primary hover:-translate-y-1 transition-transform h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-xs text-muted-foreground">Total de usuários cadastrados.</p>
              </CardContent>
            </Card>
          </Link>
           <Link href="/admin/reports/acquisition">
            <Card className="hover:border-primary hover:-translate-y-1 transition-transform h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Aquisição de Usuários</CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Visualizar</div>
                <p className="text-xs text-muted-foreground">Veja como os usuários encontraram seu app.</p>
              </CardContent>
            </Card>
          </Link>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Visão Geral da Atividade</CardTitle>
          <CardDescription>Gráficos de atividade por período aparecerão aqui em breve, sempre de forma anônima e agregada.</CardDescription>
        </CardHeader>
        <CardContent className="h-96 flex items-center justify-center">
            <p className="text-muted-foreground">Área de Gráfico Principal</p>
        </CardContent>
      </Card>
    </div>
  );
}
