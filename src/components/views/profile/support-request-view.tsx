
'use client';

import { useState } from 'react';
import { ArrowLeft, Send, Loader2, MessageSquare, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSupportTickets } from '@/hooks/use-support-tickets';
import { Label } from '@/components/ui/label';


interface SupportRequestViewProps {
  onBack: () => void;
}

const supportSchema = z.object({
  subject: z.string().min(5, { message: 'O assunto deve ter pelo menos 5 caracteres.' }),
  message: z.string().min(10, { message: 'A mensagem deve ter pelo menos 10 caracteres.' }),
});

export default function SupportRequestView({ onBack }: SupportRequestViewProps) {
    const { toast } = useToast();
    const { addSupportTicket } = useSupportTickets();
    const [isSending, setIsSending] = useState(false);
    const form = useForm<z.infer<typeof supportSchema>>({
        resolver: zodResolver(supportSchema),
        defaultValues: { subject: '', message: '' },
    });

    const handleSendRequest = async (values: z.infer<typeof supportSchema>) => {
        setIsSending(true);
        try {
            await addSupportTicket(values.subject, values.message);
            toast({
                title: 'Solicitação Enviada!',
                description: 'Sua mensagem foi enviada para nossa equipe de suporte. Responderemos em breve no seu e-mail de cadastro.',
            });
            onBack();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erro ao Enviar',
                description: 'Não foi possível enviar sua solicitação. Tente novamente mais tarde.',
            });
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="p-4 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-2xl font-bold">Solicitar Suporte</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Como podemos ajudar?</CardTitle>
                    <CardDescription>
                        Descreva seu problema ou dúvida e nossa equipe responderá o mais rápido possível no seu e-mail de cadastro.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(handleSendRequest)} className="space-y-6">
                        <Controller
                            name="subject"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <div className="space-y-2">
                                    <Label htmlFor="subject" className="flex items-center gap-2"><FileText className="h-4 w-4" /> Assunto</Label>
                                    <Input id="subject" placeholder="Ex: Problema ao salvar despesa" {...field} disabled={isSending} />
                                    {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                                </div>
                            )}
                        />

                        <Controller
                            name="message"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <div className="space-y-2">
                                    <Label htmlFor="message" className="flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Mensagem</Label>
                                    <Textarea
                                        id="message"
                                        placeholder="Descreva seu problema em detalhes aqui..."
                                        className="h-48"
                                        {...field}
                                        disabled={isSending}
                                    />
                                    {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
                                </div>
                            )}
                        />

                        <Button type="submit" className="w-full" disabled={isSending}>
                            {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                            Enviar Solicitação
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
