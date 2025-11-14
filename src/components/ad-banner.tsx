
'use client';

import { useEffect, useState } from 'react';

// Adicione seu ID de editor do AdSense aqui.
// Este ID é seguro para ser exposto publicamente.
const ADSENSE_PUBLISHER_ID = 'ca-pub-9398262472976335';

// Componente AdBanner para encapsular a lógica do AdMob
const AdBanner = ({ adSlot }: { adSlot: string }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Só execute a lógica do anúncio depois que o componente for montado no cliente.
    if (!isMounted) {
      return;
    }

    // 1. Carrega o script do AdSense se ele ainda não estiver na página.
    const scriptId = 'adsbygoogle-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    // 2. Tenta exibir o anúncio.
    try {
      // Acessa adsbygoogle através de window para segurança de tipo
      const adsbygoogle = (window as any).adsbygoogle || [];
      adsbygoogle.push({});
    } catch (e) {
      console.error('Falha ao tentar exibir o anúncio do AdMob:', e);
    }
  }, [adSlot, isMounted]); // Re-executa o efeito se o slot ou o estado de montagem mudar

  return (
    <div className="h-14 bg-secondary/50 flex items-center justify-center text-sm text-muted-foreground border-t border-b border-primary/10 px-4 text-center">
      {isMounted ? (
        <ins
          key={adSlot} // Adicionar uma chave garante que o componente seja recriado se o adSlot mudar
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_PUBLISHER_ID}
          data-ad-slot={adSlot} // Usa o ID do slot passado como propriedade
          data-ad-format="auto"
          data-full-width-responsive="true"
        ></ins>
      ) : (
        // Renderiza um placeholder no servidor para evitar o erro de hidratação
        <span>Carregando anúncio...</span>
      )}
    </div>
  );
};

export default AdBanner;
