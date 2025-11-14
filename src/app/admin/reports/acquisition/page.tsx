
'use client';

import { useMemo } from 'react';
import { useAdminData } from '@/hooks/use-admin-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { ArrowLeft, Loader2, PieChart as PieChartIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const howHeardOptions: Record<string, string> = {
    'google': 'Pesquisa Google',
    'social_media': 'Anúncio no Instagram/Facebook',
    'friend': 'Indicação de amigo',
    'play_store': 'Play Store',
    'other': 'Outro',
    'undefined': 'Não respondeu'
};

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function AcquisitionReportPage() {
  const { users, loading } = useAdminData();

  const acquisitionData = useMemo(() => {
    if (loading || users.length === 0) {
        return [];
    }
    
    const counts = users.reduce((acc, user) => {
        const key = user.howHeard || 'undefined';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([key, value]) => ({
        name: howHeardOptions[key] || 'Desconhecido',
        value: value,
    })).sort((a, b) => b.value - a.value);

  }, [users, loading]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon">
                <Link href="/admin/reports">
                    <ArrowLeft className="h-4 w-4" />
                </Link>
            </Button>
            <h2 className="text-3xl font-bold tracking-tight">Relatório de Aquisição</h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5" />
                    Canais de Aquisição
                </CardTitle>
                <CardDescription>
                    Distribuição de como os usuários conheceram o aplicativo.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {acquisitionData.length > 0 ? (
                    <div className="h-80 w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={acquisitionData} 
                                    cx="50%" 
                                    cy="50%" 
                                    labelLine={false} 
                                    outerRadius={120} 
                                    dataKey="value"
                                    nameKey="name"
                                >
                                    {acquisitionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: number, name: string) => [`${value} usuário(s)`, name]}
                                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                                />
                                <Legend wrapperStyle={{fontSize: "0.8rem"}} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="h-80 flex items-center justify-center text-muted-foreground">
                        Nenhum dado de aquisição disponível.
                    </div>
                )}
            </CardContent>
        </Card>
        <Card className="lg:col-span-2">
             <CardHeader>
                <CardTitle>Contagem por Canal</CardTitle>
                 <CardDescription>
                    Número absoluto de usuários por canal.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Canal</TableHead>
                            <TableHead className="text-right">Usuários</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {acquisitionData.map((item) => (
                            <TableRow key={item.name}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-right font-bold">{item.value}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
