
'use client';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, MessageSquareQuote } from 'lucide-react';
import { useAdminSuggestions } from '@/hooks/use-suggestions';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ClientOnly from '@/components/client-only';
import ReactMarkdown from 'react-markdown';

export default function AdminSuggestionsPage() {
  const { suggestions, loading } = useAdminSuggestions();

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
          Sugestões dos Usuários
        </h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquareQuote className="h-5 w-5" /> Caixa de Entrada
          </CardTitle>
          <CardDescription>
            Aqui estão os feedbacks e sugestões enviados pelos usuários do
            aplicativo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {suggestions.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {suggestions.map((suggestion) => (
                <AccordionItem key={suggestion.id} value={suggestion.id}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-4 text-left">
                       <Avatar className="h-9 w-9">
                          <AvatarFallback>{suggestion.userName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div className='flex-1'>
                            <p className="font-semibold">{suggestion.userName}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs md:max-w-md">
                                {suggestion.text}
                            </p>
                        </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 p-4 bg-muted/50 rounded-md">
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                        <ReactMarkdown>{suggestion.text}</ReactMarkdown>
                    </div>
                    <div className="text-xs text-muted-foreground pt-2 border-t">
                        <p>Enviado por: {suggestion.userEmail}</p>
                        <p>
                            Data:{' '}
                            <ClientOnly>
                                {formatDistanceToNow(new Date(suggestion.createdAt), {
                                addSuffix: true,
                                locale: ptBR,
                                })}
                            </ClientOnly>
                        </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-48">
              <p className="text-muted-foreground">
                Nenhuma sugestão foi enviada ainda.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
