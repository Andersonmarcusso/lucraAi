
'use client';

import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Save, Loader2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLegal } from '@/hooks/use-legal';
import type { LegalTexts } from '@/lib/types';
import { useForm, Controller } from 'react-hook-form';
import { useAdminData } from '@/hooks/use-admin-data';

export default function AdminLegalPage() {
    const { toast } = useToast();
    const { legalTexts, loading: legalLoading, updateLegalTexts } = useLegal();
    const { loading: adminLoading } = useAdminData();
    const { control, handleSubmit, reset, formState: { isSubmitting, isDirty } } = useForm<LegalTexts>({
        defaultValues: {
            privacyPolicy: '',
            termsOfService: ''
        }
    });

    const loading = legalLoading || adminLoading;

    useEffect(() => {
        if (legalTexts && (legalTexts.privacyPolicy || legalTexts.termsOfService)) {
            reset(legalTexts);
        }
    }, [legalTexts, reset]);

    const handleSaveChanges = async (data: LegalTexts) => {
        try {
            await updateLegalTexts({
                ...data,
                documentPath: 'config/legalTexts' // Passando o caminho para o flow seguro
            });
            toast({
                title: "Textos Legais Salvos!",
                description: "Suas alterações foram aplicadas com sucesso.",
            });
            reset(data); // Resync form with new saved state
        } catch(error) {
            console.error("Failed to update legal texts:", error);
            const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
            toast({
                variant: 'destructive',
                title: 'Erro ao Salvar',
                description: errorMessage
            });
        }
    };
    
    if (loading) {
        return (
          <div className="flex items-center justify-center h-screen w-full">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )
    }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <form onSubmit={handleSubmit(handleSaveChanges)} className="space-y-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Gerenciador de Textos Legais</h2>
            <Button size="lg" type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Salvar Alterações
            </Button>
        </div>
      
        <div className="grid lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5"/> Política de Privacidade</CardTitle>
                    <CardDescription>
                        Edite o conteúdo da página de Política de Privacidade.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Controller
                        name="privacyPolicy"
                        control={control}
                        render={({ field }) => (
                            <Textarea 
                                placeholder="Digite a política de privacidade aqui..."
                                className="h-96 min-h-96"
                                {...field}
                            />
                        )}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5"/> Termos de Serviço</CardTitle>
                    <CardDescription>
                        Edite o conteúdo da página de Termos de Serviço.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Controller
                        name="termsOfService"
                        control={control}
                        render={({ field }) => (
                           <Textarea 
                                placeholder="Digite os termos de serviço aqui..."
                                className="h-96 min-h-96"
                                {...field}
                            />
                        )}
                    />
                </CardContent>
            </Card>
        </div>
      </form>
    </div>
  );
}
