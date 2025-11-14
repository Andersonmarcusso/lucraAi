
'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Recycle, LifeBuoy, ShieldAlert } from 'lucide-react';

export default function AdminCyclesPage() {

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Ciclos e Análise</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Link href="#">
          <Card className="hover:border-primary hover:-translate-y-1 transition-transform h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <LifeBuoy className="h-6 w-6 text-primary" />
                Ciclo de Vida do Desenvolvimento
              </CardTitle>
              <CardDescription>
                Acompanhe as fases, desde a concepção até o lançamento e manutenção do aplicativo.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Clique para ver detalhes do ciclo de vida.</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="#">
          <Card className="hover:border-primary hover:-translate-y-1 transition-transform h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <ShieldAlert className="h-6 w-6 text-primary" />
                Gestão de Riscos
              </CardTitle>
              <CardDescription>
                Identifique, analise e mitigue os riscos associados ao projeto e ao negócio.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Clique para gerenciar os riscos.</p>
            </CardContent>
          </Card>
        </Link>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Recycle className="h-5 w-5" />
            Análise de Ciclos de Ganhos
          </CardTitle>
          <CardDescription>
            Em breve: ferramentas para analisar os ciclos de ganhos e despesas dos motoristas.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
            <p className="text-muted-foreground">O conteúdo desta seção será adicionado em breve.</p>
        </CardContent>
      </Card>
    </div>
  );
}
