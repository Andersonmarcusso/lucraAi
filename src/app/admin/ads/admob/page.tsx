
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Loader2, Key, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSettings, type AppSettings } from '@/hooks/use-settings';
import { useForm, Controller } from 'react-hook-form';
import { useAdminData } from '@/hooks/use-admin-data';

// Apenas os campos de ID para o formulário
type AdMobSettings = Pick<AppSettings, 'adBannerId' | 'interstitialAdId'>;

export default function AdMobSettingsPage() {
    const { toast } = useToast();
    const { settings, loading: settingsLoading, updateSettings } = useSettings();
    const { loading: adminLoading } = useAdminData();
    const { control, handleSubmit, reset, formState: { isSubmitting, isDirty } } = useForm<AdMobSettings>({
        defaultValues: {
            adBannerId: '',
            interstitialAdId: ''
        }
    });
    
    const loading = settingsLoading || adminLoading;

    // A lógica foi ajustada para popular o formulário corretamente quando as configurações são carregadas.
    useEffect(() => {
        if (settings && (settings.adBannerId || settings.interstitialAdId)) {
            reset({
                adBannerId: settings.adBannerId,
                interstitialAdId: settings.interstitialAdId,
            });
        }
    }, [settings, reset]);

    const handleSaveChanges = async (data: AdMobSettings) => {
        try {
            await updateSettings({
                ...data,
                documentPath: 'config/appSettings' // Passando o caminho para o flow seguro
            });
            toast({
                title: "Configurações Salvas!",
                description: "Os IDs de anúncio do AdMob foram atualizados.",
            });
            reset(data); // Reseta o estado 'isDirty' do formulário
        } catch (error) {
            console.error("Failed to update AdMob settings:", error);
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
            <div>
                 <Button asChild variant="ghost" className="-ml-4">
                    <Link href="/admin/ads">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Voltar
                    </Link>
                </Button>
                <h2 className="text-3xl font-bold tracking-tight">Configurações AdMob</h2>
            </div>
            <Button size="lg" type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Salvar Alterações
            </Button>
        </div>
      
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5"/> IDs de Anúncios</CardTitle>
                <CardDescription>
                    Insira os IDs dos blocos de anúncio criados no seu painel do Google AdMob. Use os IDs de teste se não tiver os IDs reais.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Controller
                    name="adBannerId"
                    control={control}
                    render={({ field }) => (
                        <div className="space-y-2">
                            <Label htmlFor="ad-banner-id">ID do Bloco de Anúncio (Banner Rodapé)</Label>
                            <Input 
                                id="ad-banner-id"
                                placeholder="ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX" 
                                {...field}
                            />
                        </div>
                    )}
                />
                 <Controller
                    name="interstitialAdId"
                    control={control}
                    render={({ field }) => (
                        <div className="space-y-2">
                            <Label htmlFor="interstitial-ad-id">ID do Bloco de Anúncio (Intersticial Fim de Turno)</Label>
                            <Input 
                                id="interstitial-ad-id"
                                placeholder="ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX" 
                                {...field}
                            />
                        </div>
                    )}
                />
            </CardContent>
        </Card>
      </form>
    </div>
  );
}
