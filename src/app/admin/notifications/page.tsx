
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Bell, Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/ai/index";
import { Separator } from "@/components/ui/separator";

export default function AdminNotificationsPage() {
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSendNotification = async () => {
        if (!title || !message) {
            toast({
                variant: 'destructive',
                title: "Campos Vazios",
                description: "Por favor, preencha o título e a mensagem da notificação.",
            });
            return;
        }
        
        setIsSending(true);
        try {
            const result = await sendNotification({ title, message });
            if (result.success) {
                 toast({
                    title: "Notificação Enviada!",
                    description: result.message,
                });
                setTitle('');
                setMessage('');
            } else {
                 toast({
                    variant: 'destructive',
                    title: "Falha no Envio",
                    description: result.message,
                });
            }
        } catch (error) {
            console.error("Failed to send notification:", error);
            toast({
                variant: 'destructive',
                title: "Erro Inesperado",
                description: "Ocorreu um erro de rede ao tentar enviar a notificação.",
            });
        } finally {
            setIsSending(false);
        }
    };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Enviar Notificações</h2>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5"/> Criar Nova Notificação</CardTitle>
            <CardDescription>
                Escreva uma mensagem para enviar como uma notificação push para os usuários do aplicativo.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

            <div className="space-y-2">
                <Label htmlFor="notification-title">Título da Notificação</Label>
                <Input 
                    id="notification-title" 
                    placeholder="Ex: Mensagem Motivacional!"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isSending}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="notification-message">Mensagem</Label>
                <Textarea 
                    id="notification-message" 
                    placeholder="Ex: Não desista, o sucesso está logo ali!"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={isSending}
                />
            </div>
            <div className="flex justify-end">
                <Button size="lg" onClick={handleSendNotification} disabled={isSending}>
                    {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Enviar Notificação
                </Button>
            </div>
        </CardContent>
    </Card>

    <Card>
        <CardHeader>
            <CardTitle>Histórico de Envios</CardTitle>
            <CardDescription>
                Em breve: uma lista de todas as notificações que você já enviou.
            </CardDescription>
        </CardHeader>
        <CardContent className="h-48 flex items-center justify-center">
            <p className="text-muted-foreground">O histórico de notificações aparecerá aqui.</p>
        </CardContent>
    </Card>

    </div>
  );
}
