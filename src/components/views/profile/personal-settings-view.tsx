
'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, CalendarIcon, Save, User, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useProfile } from '@/hooks/use-profile';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const profileSchema = z.object({
  name: z.string().min(3, 'O nome completo é obrigatório.'),
  nickname: z.string().optional(),
  phone: z.string().min(10, 'O telefone é obrigatório.'),
  cityState: z.string().min(3, 'A cidade/estado é obrigatória.'),
  dob: z.date().optional(),
  howHeard: z.string({
    required_error: 'Por favor, selecione uma opção para nos ajudar a crescer!',
  }).min(1, 'Por favor, selecione uma opção.'),
});

interface PersonalSettingsViewProps {
  onBack: () => void;
}

const howHeardOptions = [
    { value: 'google', label: 'Pesquisa Google' },
    { value: 'social_media', label: 'Anúncio no Instagram/Facebook' },
    { value: 'friend', label: 'Indicação de amigo' },
    { value: 'play_store', label: 'Play Store' },
    { value: 'other', label: 'Outro' },
];

export default function PersonalSettingsView({ onBack }: PersonalSettingsViewProps) {
    const [isEditing, setIsEditing] = useState(false);
    const { toast } = useToast();
    const { profile, updateProfile } = useProfile();

    const form = useForm<z.infer<typeof profileSchema>>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            name: '',
            nickname: '',
            phone: '',
            cityState: '',
            dob: undefined,
            howHeard: '',
        },
    });

    useEffect(() => {
        if (profile) {
            form.reset({
                name: profile.name || '',
                nickname: profile.nickname || '',
                phone: profile.phone || '',
                cityState: profile.cityState || '',
                dob: profile.dob ? new Date(profile.dob) : undefined,
                howHeard: profile.howHeard || '',
            });
            // If the profile is not marked as complete, or howHeard is missing, start in editing mode.
            if (!profile.profileComplete || !profile.howHeard) {
                setIsEditing(true);
            }
        }
    }, [profile, form]);

    const onSubmit = (values: z.infer<typeof profileSchema>) => {
        updateProfile({
            name: values.name,
            nickname: values.nickname,
            phone: values.phone,
            cityState: values.cityState,
            dob: values.dob?.toISOString() || null,
            howHeard: values.howHeard,
            profileComplete: true, // Mark profile as complete on first save
        });
        toast({
            title: 'Perfil atualizado!',
            description: 'Suas informações foram salvas com sucesso.',
        });
        setIsEditing(false);
    };

    const handleCancel = () => {
        if (profile) {
            form.reset({
                name: profile.name,
                nickname: profile.nickname,
                phone: profile.phone,
                cityState: profile.cityState,
                dob: profile.dob ? new Date(profile.dob) : undefined,
                howHeard: profile.howHeard || '',
            });
        }
        // Only allow canceling out of editing mode if the profile was already complete and howHeard is filled
        if (profile && profile.profileComplete && profile.howHeard) {
            setIsEditing(false);
        } else {
            toast({
                title: 'Cadastro Incompleto',
                description: 'Por favor, finalize seu cadastro para continuar.',
                variant: 'destructive',
            });
        }
    }
    
    if (!profile) {
        return null;
    }
    
    // The `howHeard` field should only be visible when editing and if it hasn't been set yet.
    const showHowHeardField = isEditing && !profile.howHeard;

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Dados Pessoais</h1>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" /> Suas Informações
                    </CardTitle>
                    <CardDescription>
                        {isEditing ? 'Edite suas informações abaixo.' : 'Visualize suas informações. Clique em editar para alterá-las.'}
                    </CardDescription>
                </div>
                {!isEditing && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                        <Pencil className="mr-2 h-4 w-4" /> Editar
                    </Button>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome completo" {...field} disabled={!isEditing} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Como quer ser chamado? (Apelido)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: João" {...field} disabled={!isEditing} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                    <Input type="email" defaultValue={profile.email} disabled />
                </FormControl>
              </FormItem>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input placeholder="(XX) XXXXX-XXXX" {...field} disabled={!isEditing} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cityState"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade/Estado de Atuação</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: São Paulo, SP" {...field} disabled={!isEditing} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
               <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Nascimento (Opcional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={!isEditing}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: ptBR })
                            ) : (
                              <span>Escolha uma data</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1940-01-01")
                          }
                          initialFocus
                          captionLayout="dropdown-buttons"
                          fromYear={1940}
                          toYear={new Date().getFullYear()}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {showHowHeardField && (
                 <FormField
                    control={form.control}
                    name="howHeard"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Como você nos conheceu?</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Selecione uma opção..." />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {howHeardOptions.map(option => (
                                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}
            </CardContent>
          </Card>
          {isEditing && (
            <div className="flex flex-col sm:flex-row gap-2">
                <Button type="button" variant="outline" className="w-full" onClick={handleCancel}>
                    Cancelar
                </Button>
                <Button type="submit" className="w-full">
                    <Save className="mr-2 h-4 w-4" /> Salvar Alterações
                </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
