
'use client';

import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Save, Megaphone, Wrench, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSettings, type AppSettings } from '@/hooks/use-settings';
import { useForm, Controller } from 'react-hook-form';
import { useAdminData } from '@/hooks/use-admin-data';

export default function AdminSettingsPage() {
    const { toast } = useToast();
    const { settings, loading: settingsLoading, updateSettings } = useSettings();
    const { loading: adminLoading } = useAdminData();
    const { control, handleSubmit, reset, formState: { isSubmitting, isDirty } } = useForm<AppSettings>();

    const loading = settingsLoading || adminLoading;

    useEffect(() => {
        if (settings) {
            reset(settings);
        }
    }, [settings, reset]);

    const handleSaveChanges = async (data: AppSettings) => {
        try {
            await updateSettings({
                ...data,
                documentPath: 'config/appSettings' // Passando o caminho para o flow seguro
            });
            toast({
                title: "Configurações Salvas!",
                description: "Suas alterações foram aplicadas com sucesso.",
            });
            reset(data); // Resync form with new saved state
        } catch (error) {
            console.error("Failed to update settings:", error);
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
            <h2 className="text-3xl font-bold tracking-tight">Configurações Gerais</h2>
            <Button size="lg" type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Salvar Alterações
            </Button>
        </div>
      
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Megaphone className="h-5 w-5"/> Anúncios</CardTitle>
                    <CardDescription>
                        Controle a exibição e os IDs dos blocos de anúncios do AdMob.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Controller
                        name="adsEnabled"
                        control={control}
                        render={({ field }) => (
                            <div className="flex items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <Label htmlFor="ads-enabled" className="text-base">Ativar Anúncios</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Exibe ou oculta os anúncios em todo o app.
                                    </p>
                                </div>
                                <Switch id="ads-enabled" checked={field.value} onCheckedChange={field.onChange} />
                            </div>
                        )}
                    />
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

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5"/> Modo de Manutenção</CardTitle>
                    <CardDescription>
                        Coloque o app em modo de manutenção para realizar atualizações.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Controller
                        name="maintenanceMode"
                        control={control}
                        render={({ field }) => (
                            <div className="flex items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <Label htmlFor="maintenance-mode" className="text-base">Ativar modo de manutenção</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Usuários verão uma mensagem e não poderão usar o app.
                                    </p>
                                </div>
                                <Switch id="maintenance-mode" checked={field.value} onCheckedChange={field.onChange} />
                            </div>
                        )}
                    />
                     <Controller
                        name="maintenanceMessage"
                        control={control}
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label htmlFor="maintenance-message">Mensagem de Manutenção</Label>
                                <Textarea 
                                    id="maintenance-message" 
                                    placeholder="Ex: Estamos realizando uma manutenção rápida. Voltamos em breve!" 
                                    {...field}
                                />
                            </div>
                        )}
                    />
                </CardContent>
            </Card>
        </div>
      </form>
    </div>
  );
}
