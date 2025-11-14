
'use client';

import { ArrowLeft, Mail, Calendar, UserCheck, UserX, Loader2, User } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdminData } from '@/hooks/use-admin-data';

export default function UserDetailClient({ params }: { params: { id: string } }) {
  const { users, loading } = useAdminData();

  // The user ID might be inside an array if it's a catch-all route.
  // This handles both ['some-id'] and 'some-id' cases.
  const userId = Array.isArray(params.id) ? params.id[0] : params.id;
  const user = users.find(u => u.id === userId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full space-y-4">
        <p>Usuário não encontrado.</p>
        <Button asChild>
            <Link href="/admin/users">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para a lista de usuários
            </Link>
        </Button>
      </div>
    );
  }

  const status = 'active'; // This is a placeholder as we don't track status
  // Use a placeholder for joined date, as we don't store it yet.
  const joined = '2024-01-01T00:00:00.000Z';

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon">
                <Link href="/admin/users">
                    <ArrowLeft className="h-4 w-4" />
                </Link>
            </Button>
            <h2 className="text-3xl font-bold tracking-tight">Detalhes do Usuário</h2>
        </div>
        <Card>
            <CardHeader className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 bg-muted rounded-full border">
                  <User className="w-16 h-16" />
                </div>
                <div>
                    <CardTitle className="text-2xl">{user.name}</CardTitle>
                    <CardDescription className="flex items-center justify-center gap-2 pt-1">
                        <Mail className="h-4 w-4" /> {user.email}
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                 <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Status</p>
                    <Badge variant={status === 'active' ? 'default' : 'secondary'} className="text-base">
                        {status === 'active' ?
                            <><UserCheck className="mr-2 h-4 w-4"/> Ativo</> :
                            <><UserX className="mr-2 h-4 w-4"/> Inativo</>
                        }
                    </Badge>
                </div>
                <div className="flex flex-col items-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Data de Cadastro</p>
                    <p className="font-semibold text-lg flex items-center gap-2">
                        <Calendar className="h-4 w-4" /> {new Date(joined).toLocaleDateString('pt-BR')}
                    </p>
                </div>
            </CardContent>
        </Card>

        <Card>
             <CardHeader>
                <CardTitle>Histórico de Atividade</CardTitle>
                <CardDescription>Em breve: histórico de turnos, ganhos e despesas do usuário.</CardDescription>
            </CardHeader>
             <CardContent className="h-48 flex items-center justify-center">
                <p className="text-muted-foreground">Dados de atividade do usuário aparecerão aqui.</p>
            </CardContent>
        </Card>
    </div>
  );
}
