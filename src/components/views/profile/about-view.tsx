
'use client';

import { useState } from 'react';
import { ArrowLeft, Mail, Star, Share2, Lightbulb, Send, Loader2, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useSuggestions } from '@/hooks/use-suggestions';
import Link from 'next/link';

interface AboutViewProps {
  onBack: () => void;
  onNavigate: (view: 'support_request') => void;
}

export default function AboutView({ onBack, onNavigate }: AboutViewProps) {
  const { toast } = useToast();
  const { addSuggestion } = useSuggestions();
  const [suggestion, setSuggestion] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'LucraAí - Seu assistente para uma rota mais lucrativa',
        text: 'Confira o LucraAí, o app que me ajuda a maximizar meus ganhos como motorista!',
        url: window.location.href,
      })
      .then(() => console.log('Successful share'))
      .catch((error) => console.log('Error sharing', error));
    } else {
        toast({
            title: 'Compartilhamento não suportado',
            description: 'Seu navegador não suporta a função de compartilhamento.'
        })
    }
  };

  const handleSendSuggestion = async () => {
    if (suggestion.trim().length < 10) {
        toast({
            variant: 'destructive',
            title: 'Sugestão muito curta',
            description: 'Por favor, descreva sua ideia com mais detalhes.',
        });
        return;
    }
    setIsSending(true);
    try {
        await addSuggestion(suggestion);
        toast({
            title: 'Sugestão Enviada!',
            description: 'Obrigado por nos ajudar a melhorar o LucraAí!',
        });
        setSuggestion('');
        setIsDialogOpen(false);
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Erro ao enviar',
            description: 'Não foi possível enviar sua sugestão. Tente novamente mais tarde.',
        });
    } finally {
        setIsSending(false);
    }
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Sobre o App</h1>
      </div>

      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            LucraAí
          </CardTitle>
          <CardDescription>
            Versão 1.1
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-base h-auto py-2"
              onClick={() => onNavigate('support_request')}
            >
              <LifeBuoy className="w-5 h-5 text-primary" /> Suporte ao usuário
            </Button>
           <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2">
            <Star className="w-5 h-5 text-primary" /> Avaliar o app
          </Button>
           <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2" onClick={handleShare}>
            <Share2 className="w-5 h-5 text-primary" /> Compartilhar com amigos
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-3 text-base h-auto py-2">
                    <Lightbulb className="w-5 h-5 text-primary" /> Enviar Sugestão
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Mande sua Sugestão</DialogTitle>
                    <DialogDescription>
                        Sua opinião é muito importante! O que podemos fazer para melhorar sua experiência?
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Textarea
                        placeholder="Descreva sua sugestão aqui..."
                        rows={5}
                        value={suggestion}
                        onChange={(e) => setSuggestion(e.target.value)}
                        disabled={isSending}
                    />
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isSending}>Cancelar</Button>
                    </DialogClose>
                    <Button onClick={handleSendSuggestion} disabled={isSending || suggestion.trim().length < 10}>
                        {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        Enviar
                    </Button>
                </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
