'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useState } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
  } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const loginSchema = z.object({
    email: z.string().email({ message: 'Por favor, insira um email válido.' }),
    password: z.string().min(1, { message: 'A senha é obrigatória.' }),
});

export default function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { toast } = useToast();

  const isFirebaseConfigured = !!auth;

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  
  const handleEmailPasswordSubmit = async (values: z.infer<typeof loginSchema>) => {
    if (!isFirebaseConfigured) {
        toast({
            variant: "destructive",
            title: "Firebase não configurado",
            description: "A autenticação está desabilitada.",
        });
        return;
    }
    setIsSigningIn(true);
    try {
        // A verificação de 'admin' será feita pelo layout do admin após o login.
        await signInWithEmailAndPassword(auth, values.email, values.password);
        // Redirect to the originally requested page or default to /admin
        const redirectUrl = searchParams.get('redirect') || '/admin';
        router.push(redirectUrl);
    } catch (error: any) {
        console.error(`Admin login error`, error);
        let description = "Ocorreu um erro. Verifique os dados e tente novamente.";
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            description = 'Email ou senha inválidos.';
        }
        toast({
            variant: "destructive",
            title: "Erro ao Entrar",
            description: description,
        });
    } finally {
        setIsSigningIn(false);
    }
  };
  
  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-primary">LucraAí</h1>
          <p className="text-muted-foreground">Painel Administrativo</p>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Login de Administrador</CardTitle>
            <CardDescription>Acesse com suas credenciais</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleEmailPasswordSubmit)} className="space-y-4">
                     <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input type="email" placeholder="admin@email.com" {...field} disabled={isSigningIn} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Senha</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="Sua senha" {...field} disabled={isSigningIn} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" disabled={isSigningIn || !isFirebaseConfigured}>
                        {isSigningIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <LogIn className="mr-2 h-4 w-4" />
                        Entrar
                    </Button>
                </form>
            </Form>

            {!isFirebaseConfigured && (
                <p className="mt-4 text-center text-xs text-destructive">
                    A configuração do Firebase está ausente. O login não funcionará.
                </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
