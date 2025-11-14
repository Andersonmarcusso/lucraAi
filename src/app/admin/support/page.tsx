
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LifeBuoy, Inbox, CircleUserRound, Mail, Loader2, MailWarning } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ClientOnly from '@/components/client-only';
import { useAdminSupportTickets } from '@/hooks/use-support-tickets';
import type { SupportTicket, SupportTicketStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


const getStatusVariant = (status: SupportTicketStatus) => {
    switch (status) {
        case 'new': return 'default';
        case 'in_progress': return 'secondary';
        case 'closed': return 'outline';
        default: return 'secondary';
    }
};

const getStatusLabel = (status: SupportTicketStatus) => {
    switch (status) {
        case 'new': return 'Novo';
        case 'in_progress': return 'Em Andamento';
        case 'closed': return 'Fechado';
        default: return 'Desconhecido';
    }
}


export default function AdminSupportPage() {
  const { tickets, loading, updateTicketStatus } = useAdminSupportTickets();
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const { toast } = useToast();

  const handleStatusUpdate = async (ticketId: string, status: SupportTicketStatus) => {
    setIsUpdating(ticketId);
    try {
      await updateTicketStatus(ticketId, status);
      toast({
        title: 'Status do Ticket Alterado!',
        description: `O ticket foi marcado como "${getStatusLabel(status)}".`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao Atualizar',
        description: 'Não foi possível alterar o status do ticket.',
      });
    } finally {
      setIsUpdating(null);
    }
  }
  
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
        <h2 className="text-3xl font-bold tracking-tight">
          Suporte ao Usuário
        </h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Inbox className="h-5 w-5" /> Caixa de Entrada de Suporte
          </CardTitle>
          <CardDescription>
            Visualize e gerencie as solicitações de suporte dos usuários.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {tickets.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                {tickets.map((ticket) => (
                    <AccordionItem key={ticket.id} value={ticket.id}>
                    <AccordionTrigger>
                        <div className="flex items-center gap-4 text-left w-full">
                           <Avatar className="h-9 w-9">
                              <AvatarFallback>{ticket.userName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div className='flex-1 min-w-0'>
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold truncate">{ticket.userName}</p>
                                    <Badge variant={getStatusVariant(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground truncate">
                                    {ticket.subject}
                                </p>
                            </div>
                            <p className="text-sm text-muted-foreground ml-auto hidden md:block shrink-0">
                                <ClientOnly>
                                    {formatDistanceToNow(new Date(ticket.createdAt), {
                                    addSuffix: true,
                                    locale: ptBR,
                                    })}
                                </ClientOnly>
                            </p>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 p-4 bg-muted/50 rounded-md">
                        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                            <p>{ticket.message}</p>
                        </div>
                        <div className="text-xs text-muted-foreground pt-2 border-t space-y-1">
                            <p className="flex items-center gap-2"><CircleUserRound size={14}/> <strong>Usuário:</strong> {ticket.userName}</p>
                            <p className="flex items-center gap-2"><Mail size={14}/> <strong>Email:</strong> {ticket.userEmail}</p>
                        </div>
                        <div className="flex gap-2 pt-4">
                            <Button asChild size="sm">
                                <a href={`mailto:${ticket.userEmail}?subject=Re: Suporte LucraAí - ${ticket.subject}`}>
                                    <MailWarning className="mr-2 h-4 w-4" /> Responder por Email
                                </a>
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" disabled={isUpdating === ticket.id}>
                                         {isUpdating === ticket.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                        Alterar Status
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuLabel>Marcar como</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(ticket.id, 'new')}>Novo</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(ticket.id, 'in_progress')}>Em Andamento</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusUpdate(ticket.id, 'closed')}>Fechado</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                        </div>
                    </AccordionContent>
                    </AccordionItem>
                ))}
                </Accordion>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center h-48">
                    <LifeBuoy className="w-12 h-12 text-muted-foreground mb-4"/>
                    <p className="text-muted-foreground">
                        Nenhuma solicitação de suporte no momento.
                    </p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
