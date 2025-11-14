
interface AndroidInterface {
    /**
     * @JavascriptInterface
     * Mostra a notificação persistente de turno.
     * Mapeia para showShiftNotification() no Android.
     */
    showShiftNotification(): void;

    /**
     * @JavascriptInterface
     * Esconde a notificação de turno.
     * Mapeia para hideShiftNotification() no Android.
     */
    hideShiftNotification(): void;

    /**
     * @JavascriptInterface
     * Atualiza o texto da notificação de turno.
     * @param contentText O novo texto a ser exibido na notificação.
     */
    updateShiftNotification(contentText: string): void;

    /**
     * @JavascriptInterface
     * Dispara a exibição do anúncio Intersticial (tela cheia)
     * quando o motorista encerra o turno.
     * Mapeia para showInterstitialOnShiftEnd() no Android.
     */
    showInterstitialOnShiftEnd(): void;
    
    /**
     * @JavascriptInterface
     * Abre a tela de configurações de notificação do sistema para este app.
     * Mapeia para openNotificationSettings() no Android.
     */
    openNotificationSettings(): void;

    /**
     * @JavascriptInterface
     * Verifica se as notificações estão habilitadas para o app.
     * @return "true" se habilitado, "false" caso contrário.
     */
    isNotificationEnabled(): string;
}

// Estende a interface global Window para incluir o objeto 'Android'
interface Window {
    Android?: AndroidInterface;
}
