
'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Megaphone, Key } from 'lucide-react';

export default function AdminAdsPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">
          Gerenciamento de Anúncios
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* O card do AdMob foi removido daqui */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" /> Anúncios de Parceiros
            </CardTitle>
            <CardDescription>
              Esta área é para gerenciar anúncios diretos e parcerias.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-40 flex items-center justify-center">
            <p className="text-muted-foreground">
              Funcionalidade será adicionada em breve.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
