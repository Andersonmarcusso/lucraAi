
'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { LayoutDashboard, Users, BarChart, Settings, LogOut, ArrowLeft, Bell, MessageSquareQuote, Megaphone, Recycle, FileText, LifeBuoy } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
        await auth.signOut();
    }
    router.push('/login');
  }

  return (
    <Sidebar>
        <SidebarHeader>
            <h2 className="text-xl font-semibold tracking-wider p-2">LucraAí Admin</h2>
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname === '/admin'}
                        tooltip="Dashboard"
                    >
                        <Link href="/admin">
                            <LayoutDashboard />
                            <span>Dashboard</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/users')}
                        tooltip="Usuários"
                    >
                        <Link href="/admin/users">
                            <Users />
                            <span>Usuários</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/reports')}
                        tooltip="Relatórios"
                    >
                        <Link href="/admin/reports">
                            <BarChart />
                            <span>Relatórios</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/cycles')}
                        tooltip="Ciclos e Análise"
                    >
                        <Link href="/admin/cycles">
                            <Recycle />
                            <span>Ciclos e Análise</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/notifications')}
                        tooltip="Notificações"
                    >
                        <Link href="/admin/notifications">
                            <Bell />
                            <span>Notificações</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/ads')}
                        tooltip="Anúncios"
                    >
                        <Link href="/admin/ads">
                            <Megaphone />
                            <span>Anúncios</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/support')}
                        tooltip="Suporte"
                    >
                        <Link href="/admin/support">
                            <LifeBuoy />
                            <span>Suporte</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/suggestions')}
                        tooltip="Sugestões"
                    >
                        <Link href="/admin/suggestions">
                            <MessageSquareQuote />
                            <span>Sugestões</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/legal')}
                        tooltip="Termos Legais"
                    >
                        <Link href="/admin/legal">
                            <FileText />
                            <span>Termos Legais</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith('/admin/settings')}
                        tooltip="Configurações"
                    >
                        <Link href="/admin/settings">
                            <Settings />
                            <span>Configurações</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <SidebarMenu>
                 <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                        <Link href="/">
                            <ArrowLeft />
                            <span>Voltar para App</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleSignOut}>
                        <LogOut />
                        <span>Sair</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>
    </Sidebar>
  );
}
