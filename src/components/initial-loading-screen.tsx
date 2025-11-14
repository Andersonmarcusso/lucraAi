'use client';

import { Progress } from '@/components/ui/progress';
import { useEffect, useState } from 'react';

export default function InitialLoadingScreen() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // This simulates a loading progress.
    // In a real scenario, this could be tied to actual loading stages.
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(timer);
          return 95;
        }
        return prev + 5;
      });
    }, 200);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-background">
      <div className="w-full max-w-sm p-8 space-y-6">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-primary">LucraAí</h1>
            <p className="text-muted-foreground mt-2">Seu assistente para uma rota mais lucrativa</p>
        </div>
        <div className="space-y-2 text-center">
            <Progress value={progress} />
            <p className="text-sm text-muted-foreground animate-pulse">Carregando...</p>
        </div>
      </div>
    </div>
  );
}
