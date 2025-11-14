
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Loader2, X } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';
import { Button } from './ui/button';

// Adicione seu ID de editor do AdSense aqui.
const ADSENSE_PUBLISHER_ID = 'ca-pub-9398262472976335';

interface InterstitialAdProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InterstitialAd({ isOpen, onClose }: InterstitialAdProps) {
  const { settings } = useSettings();
  const adSlot = settings.interstitialAdId;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let script: HTMLScriptElement | null = null;
    let timeout: NodeJS.Timeout | null = null;

    if (isOpen && adSlot) {
      setIsLoading(true);
      
      // Aumentado o timeout para 12 segundos para dar mais tempo em redes lentas.
      timeout = setTimeout(() => {
        console.warn('Ad timed out, closing.');
        onClose();
      }, 12000);

      // Carrega o script do AdSense
      script = document.createElement('script');
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);

      const handleScriptLoad = () => {
          try {
            // Método mais robusto para garantir que a biblioteca esteja pronta
            ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
            setIsLoading(false);
          } catch (e) {
            console.error('Ad push error:', e);
            if(timeout) clearTimeout(timeout);
            onClose();
          }
      };
      
      script.onload = handleScriptLoad;

      script.onerror = () => {
        console.error('Ad script failed to load.');
        if(timeout) clearTimeout(timeout);
        onClose();
      };

    } else if (isOpen) {
        console.warn('Interstitial Ad is enabled but no Ad Slot ID is provided in settings.');
        onClose();
    }

    return () => {
      // Limpeza
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [isOpen, adSlot, onClose]);

  if (!isOpen) {
      return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-0 m-0 w-screen h-screen max-w-full max-h-full bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center">
        <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="absolute top-4 right-4 z-50 bg-white/20 hover:bg-white/40 text-white rounded-full"
        >
            <X className="h-6 w-6" />
        </Button>
        
        {isLoading && (
            <div className="text-center text-white space-y-2">
                <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                <p>Carregando anúncio...</p>
            </div>
        )}

        <div key={adSlot} className="w-full h-full flex items-center justify-center">
            <ins
                className="adsbygoogle"
                style={{ display: 'block', width: '320px', height: '480px' }}
                data-ad-client={ADSENSE_PUBLISHER_ID}
                data-ad-slot={adSlot}
                data-ad-format="auto"
                data-full-width-responsive="false"
            ></ins>
        </div>

      </DialogContent>
    </Dialog>
  );
}
