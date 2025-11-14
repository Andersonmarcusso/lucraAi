'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/contexts/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Profile } from '@/lib/types';
import { ADMIN_EMAILS } from '@/lib/admin-config';
import { defaultGoals } from '@/lib/types';


const loginSchema = z.object({
    email: z.string().email({ message: 'Por favor, insira um email válido.' }),
    password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

const signupSchema = z.object({
    name: z.string().min(3, { message: 'Por favor, insira seu nome completo.' }),
    phone: z.string().min(10, { message: 'Por favor, insira um telefone válido.' }),
    email: z.string().email({ message: 'Por favor, insira um email válido.' }),
    password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
    terms: z.literal(true, {
        errorMap: () => ({ message: 'Você deve aceitar os termos e condições para criar uma conta.' })
    })
});

type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

// Função para criar o perfil do usuário no Firestore
const createUserProfile = async (
    user: import('firebase/auth').User,
    additionalData: Partial<Profile> = {}
) => {
    if (!db) return;
    const profileRef = doc(db, 'profiles', user.uid);
    const isAdmin = user.email ? ADMIN_EMAILS.includes(user.email) : false;

    const newProfile: Omit<Profile, 'id'> = {
      name: user.displayName || additionalData.name || user.email?.split('@')[0] || 'Novo Usuário',
      nickname: user.displayName || additionalData.name,
      email: user.email || '',
      phone: user.phoneNumber || additionalData.phone || '',
      cityState: 'Não definido',
      vehicles: [],
      goals: defaultGoals,
      role: isAdmin ? 'admin' : 'user',
      profileComplete: false, // Profile starts as incomplete
      dob: null,
      createdAt: new Date().toISOString(), // Adiciona a data de criação
      ...additionalData,
    };
    await setDoc(profileRef, newProfile);
};

function LoginForm({ onLogin, isSigningIn, isFirebaseConfigured }: { onLogin: (values: LoginValues) => void, isSigningIn: boolean, isFirebaseConfigured: boolean }) {
    const form = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onLogin)} className="space-y-4">
                 <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="seu@email.com" {...field} disabled={isSigningIn} />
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
                    Entrar com Email
                </Button>
            </form>
        </Form>
    );
}

function SignupForm({ onSignup, isSigningIn, isFirebaseConfigured }: { onSignup: (values: SignupValues) => void, isSigningIn: boolean, isFirebaseConfigured: boolean }) {
    const form = useForm<SignupValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: { name: '', phone: '', email: '', password: '' },
    });

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSignup)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nome Completo</FormLabel>
                            <FormControl>
                                <Input placeholder="Seu nome" {...field} disabled={isSigningIn} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Telefone / WhatsApp</FormLabel>
                            <FormControl>
                                <Input placeholder="(XX) XXXXX-XXXX" {...field} disabled={isSigningIn}/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="seu@email.com" {...field} disabled={isSigningIn} />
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
                <FormField
                    control={form.control}
                    name="terms"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 pt-2">
                            <FormControl>
                                <Checkbox
                                    checked={field.value as boolean}
                                    onCheckedChange={field.onChange}
                                    disabled={isSigningIn}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel className="text-sm font-normal">
                                    Eu li e concordo com os{' '}
                                    <Link href="/termos-de-servico" className="underline hover:text-primary" target="_blank">
                                        Termos de Serviço
                                    </Link>{' '}
                                    e a{' '}
                                    <Link href="/politica-de-privacidade" className="underline hover:text-primary" target="_blank">
                                        Política de Privacidade
                                    </Link>
                                    .
                                </FormLabel>
                                <FormMessage />
                            </div>
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full" disabled={isSigningIn || !isFirebaseConfigured}>
                    {isSigningIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Criar conta
                </Button>
            </form>
        </Form>
    );
}
  
export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const { toast } = useToast();

  const isFirebaseConfigured = !!auth;
  
  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    } else if (!loading && !user) {
      setIsSigningIn(false);
    }
  }, [user, loading, router]);
  
  const handleLogin = async (values: LoginValues) => {
    if (!isFirebaseConfigured) return;
    setIsSigningIn(true);
    try {
        await signInWithEmailAndPassword(auth, values.email, values.password);
        router.push('/');
    } catch (error: any) {
        handleAuthError(error, 'login');
    } finally {
        setIsSigningIn(false);
    }
  };

  const handleSignup = async (values: SignupValues) => {
    if (!isFirebaseConfigured) return;
    setIsSigningIn(true);
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        await createUserProfile(userCredential.user, { name: values.name, phone: values.phone });
        router.push('/');
    } catch (error: any) {
        handleAuthError(error, 'signup');
    } finally {
        setIsSigningIn(false);
    }
  };
  
  const handleAuthError = (error: any, mode: 'login' | 'signup') => {
    console.error(`${mode} error`, error);
    let description = "Ocorreu um erro. Verifique os dados e tente novamente.";
    if (error.code === 'auth/invalid-credential') {
        description = 'Email ou senha inválidos. Verifique os dados e tente novamente.';
    } else if (error.code === 'auth/email-already-in-use') {
        description = 'Este email já está em uso por outra conta.';
    }
    toast({
        variant: "destructive",
        title: `Erro ao ${mode === 'login' ? 'entrar' : 'criar conta'}`,
        description: description,
    });
  }
  
  if (isSigningIn || loading || user) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-primary">LucraAí</h1>
          <p className="text-muted-foreground">Seu assistente para uma rota mais lucrativa</p>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{authMode === 'login' ? 'Login' : 'Criar Conta'}</CardTitle>
            <CardDescription>Acesse sua conta para continuar</CardDescription>
          </CardHeader>
          <CardContent>
            {authMode === 'login' ? (
                <LoginForm onLogin={handleLogin} isSigningIn={isSigningIn} isFirebaseConfigured={isFirebaseConfigured} />
            ) : (
                <SignupForm onSignup={handleSignup} isSigningIn={isSigningIn} isFirebaseConfigured={isFirebaseConfigured} />
            )}
            
            <p className="mt-6 text-center text-sm text-muted-foreground">
                {authMode === 'login' ? 'Não tem uma conta?' : 'Já tem uma conta?'}
                <Button variant="link" className="p-1" onClick={() => {
                    setAuthMode(authMode === 'login' ? 'signup' : 'login');
                }}>
                     {authMode === 'login' ? 'Crie uma agora' : 'Faça o login'}
                </Button>
            </p>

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
