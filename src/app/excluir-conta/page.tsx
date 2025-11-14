
'use client';

import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DeleteAccountPage() {
    const router = useRouter();

    return (
        <div className="flex items-center justify-center min-h-screen p-4 bg-background">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className="shrink-0">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="flex-1">
                            <CardTitle className="text-2xl">Exclusão de Conta e Dados</CardTitle>
                            <CardDescription>Instruções para exclusão de conta e dados do usuário.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-96 pr-4">
                        <div className="prose dark:prose-invert max-w-none text-sm text-muted-foreground space-y-4">
                            <p>Agradecemos por usar o LucraAí. Se você deseja excluir sua conta e todos os dados associados (incluindo ganhos, despesas, quilometragem e histórico de turnos), siga as instruções abaixo:</p>
                            
                            <h3 className="font-semibold text-lg text-foreground pt-2">Exclusão Direta no App (Recomendado):</h3>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Vá para a tela de Perfil (ou Configurações) no app LucraAí.</li>
                                <li>Clique em "Excluir Conta" e confirme sua ação.</li>
                            </ul>

                            <h3 className="font-semibold text-lg text-foreground pt-2">Solicitação por E-mail (Alternativa):</h3>
                            <p>Se você não conseguir acessar a função de exclusão no app, envie um e-mail para <a href="mailto:lucraai.app@gmail.com" className="text-primary hover:underline">lucraai.app@gmail.com</a> com o assunto "SOLICITAÇÃO DE EXCLUSÃO DE CONTA".</p>
                            <p>No corpo do e-mail, inclua o endereço de e-mail registrado na sua conta do LucraAí.</p>

                            <h3 className="font-semibold text-lg text-foreground pt-2">Prazo de Atendimento:</h3>
                            <p>O LucraAí processará sua solicitação e confirmará a exclusão permanente de todos os seus dados em nossos servidores em até 72 horas.</p>
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    );
}
