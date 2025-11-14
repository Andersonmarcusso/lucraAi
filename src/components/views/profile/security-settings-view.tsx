
'use client';

import { ArrowLeft, KeyRound, ShieldCheck, Trash2, AlertTriangle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

interface SecuritySettingsViewProps {
  onBack: () => void;
}

export default function SecuritySettingsView({ onBack }: SecuritySettingsViewProps) {
  const { toast } = useToast();

  const handleResetData = () => {
    // This is a simplified example. In a real app with Firestore,
    // you would trigger a Cloud Function to delete subcollections for the user.
    // For now, we'll just clear the local storage as a demonstration.
    const dataKeys = [
      'rotacerta_earnings',
      'rotacerta_expenses',
      'rotacerta_shifts',
      'rotacerta_goals',
      // Profile and theme settings are intentionally kept
    ];

    dataKeys.forEach(key => {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        console.error(`Failed to remove ${key} from localStorage`, error);
      }
    });

    toast({
      title: 'Dados zerados!',
      description: 'O aplicativo será recarregado para aplicar as alterações.',
    });

    // Reload the page to apply changes and re-initialize state
    setTimeout(() => {
      window.location.reload();
    }, 1500); // Give user time to read the toast
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Segurança e Privacidade</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" /> Opções de Segurança
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5">
              <Label htmlFor="two-factor" className="text-base">Autenticação em Dois Fatores</Label>
              <p className="text-sm text-muted-foreground">
                Adicione uma camada extra de segurança à sua conta.
              </p>
            </div>
            <Switch id="two-factor" />
          </div>
          <Button variant="outline" className="w-full">
            <KeyRound className="mr-2 h-4 w-4" />
            Alterar Senha
          </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Gerenciamento de Dados</CardTitle>
        </CardHeader>
        <CardContent className="p-3 rounded-lg border border-destructive/50 space-y-3">
             <h4 className="text-sm font-semibold flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-4 w-4" /> Zona de Perigo
            </h4>
             <p className="text-sm text-muted-foreground mt-1 mb-2">
                As ações abaixo são permanentes e não podem ser desfeitas.
            </p>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full justify-between">
                        Zerar Todos os Lançamentos <Trash2 className="h-4 w-4" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Essa ação não pode ser desfeita. Isso irá apagar permanentemente
                      todos os seus ganhos, despesas e histórico de turnos do seu
                      dispositivo. Suas informações de perfil não serão alteradas.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Sim, zerar tudo
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Button asChild variant="destructive" className="w-full justify-between">
                <Link href="/excluir-conta">
                    Excluir Conta Permanentemente <Trash2 className="h-4 w-4" />
                </Link>
            </Button>
        </CardContent>
      </Card>
      
       <Card>
        <CardHeader>
          <CardTitle>Privacidade</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-start gap-2">
            <Button asChild variant="link" className="p-0 h-auto">
                <Link href="/politica-de-privacidade"><FileText className="mr-2 h-4 w-4" />Ver nossa Política de Privacidade</Link>
            </Button>
             <Button asChild variant="link" className="p-0 h-auto">
                <Link href="/termos-de-servico"><FileText className="mr-2 h-4 w-4" />Ver nossos Termos de Serviço</Link>
            </Button>
        </CardContent>
      </Card>

    </div>
  );
}
