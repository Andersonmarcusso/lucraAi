
package com.lucraai.app

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.Log
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback

class MainActivity : AppCompatActivity() {

    // URL da sua aplicação web (IMPORTANTE: Mantenha sempre o seu domínio aqui)
    private val WEB_URL = "https://lucraa-2gbj9.web.app/"
    private val TAG = "LucraAi" // TAG de Log para fácil filtragem no Logcat

    // V A R I Á V E I S    D E    C L A S S E
    private lateinit var webView: WebView
    private lateinit var adView: AdView
    private lateinit var noConnectionView: View

    // VARIÁVEL PARA O ANÚNCIO INTERSTICIAL
    private var mInterstitialAd: InterstitialAd? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        // 1. Instala a Splash Screen
        val splashScreen = installSplashScreen()

        try {
            super.onCreate(savedInstanceState)
            setContentView(R.layout.activity_main)

            // 2. Inicializa o AdMob
            MobileAds.initialize(this) {}

            // 3. Encontra as Views
            webView = findViewById(R.id.webView)
            adView = findViewById(R.id.adView)
            noConnectionView = findViewById(R.id.no_connection_view)

            // 4. Configura a Splash Screen para se manter ativa até o carregamento
            splashScreen.setKeepOnScreenCondition { true }

            // 5. Configura o WebView e JSI
            setupWebView()

            // 6. Carrega os anúncios (Banner e Pré-carrega Intersticial)
            loadBannerAd()
            loadInterstitialAd()

            // 7. Verifica a conexão e carrega o conteúdo
            checkConnectionAndLoad()

        } catch (e: Exception) {
            // Este log captura qualquer erro FATAL
            Log.e(TAG, "ERRO FATAL NA INICIALIZAÇÃO DA ACTIVITY:", e)
            throw e
        }
    }

    // --- Configurações da WebView e Clientes ---

    private fun setupWebView() {
        // Força a renderização por hardware, essencial para performance de apps complexos
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)

        val webSettings: WebSettings = webView.settings
        webSettings.javaScriptEnabled = true
        webSettings.domStorageEnabled = true
        webSettings.databaseEnabled = true
        webSettings.allowFileAccess = true
        webSettings.mediaPlaybackRequiresUserGesture = false

        // 1. Uso agressivo de cache
        webSettings.cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK

        // 2. Configurações de viewport para melhor renderização
        webSettings.loadWithOverviewMode = true
        webSettings.useWideViewPort = true
        webSettings.setSupportZoom(false)

        // 3. Permite o debug da WebView via Chrome Desktop
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            WebView.setWebContentsDebuggingEnabled(true)
        }

        // 4. Permite conteúdo misto
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            webSettings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        }

        // Adiciona a Interface JavaScript (JSI) para comunicação nativa
        webView.addJavascriptInterface(WebAppInterface(this, this), "Android")

        // Configura o Cliente para gerenciar navegação e Splash Screen
        webView.webViewClient = object : WebViewClient() {

            // Controle da Splash Screen: Libera após a primeira página ser carregada
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                // CORREÇÃO: Liberar a splash screen quando a URL principal for carregada
                if (url == WEB_URL || url == "$WEB_URL/") {
                     // Libera a condição para esconder a splash screen
                     installSplashScreen().setKeepOnScreenCondition { false }
                     Log.d(TAG, "Página carregada com sucesso. Splash Screen liberada.")
                }
            }

            // Tratamento de erros de carregamento
            override fun onReceivedError(view: WebView?, errorCode: Int, description: String?, failingUrl: String?) {
                super.onReceivedError(view, errorCode, description, failingUrl)
                Log.e(TAG, "ERRO DE CARREGAMENTO WebView: $errorCode - $description. URL: $failingUrl")
            }

            // Intercepta URLs para tratamento especial (Login, Links Externos)
            override fun shouldOverrideUrlLoading(view: WebView?, url: String): Boolean {

                // 1. URL do seu próprio domínio DEVEM ser carregadas na WebView
                if (url.startsWith(WEB_URL)) {
                    return false // Deixa a WebView carregar
                }

                // 2. URLs externas (como Login do Google) usam Custom Tabs (Chrome) para segurança
                Log.d(TAG, "Tentativa de abrir URL externa: $url. Usando CustomTabs.")

                try {
                    val builder = CustomTabsIntent.Builder()
                    val customTabsIntent = builder.build()
                    customTabsIntent.launchUrl(this@MainActivity, Uri.parse(url))

                    return true // Sinaliza que o WebView NÃO deve carregar a URL
                } catch (e: Exception) {
                    // Fallback para o navegador padrão do sistema
                    Log.e(TAG, "Erro ao usar CustomTabs, abrindo com Intent padrão.", e)
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                }
            }
        }
    }

    // --- Funções de Conexão e Carregamento ---

    private fun checkConnectionAndLoad() {
        if (isNetworkAvailable()) {
            Log.d(TAG, "Conexão OK. Iniciando carregamento da WebView: $WEB_URL")

            // --- AÇÕES CRÍTICAS PARA EVITAR CRASHES OOM/RENDERER ---
            // Limpa o cache e o histórico antes de carregar para garantir um estado limpo.
            webView.clearCache(true)
            webView.clearHistory()
            // --------------------------------------------------------

            webView.visibility = View.VISIBLE
            adView.visibility = View.VISIBLE
            noConnectionView.visibility = View.GONE
            webView.loadUrl(WEB_URL)
        } else {
            Log.e(TAG, "Sem Conexão. Exibindo tela de erro.")
            webView.visibility = View.GONE
            adView.visibility = View.GONE
            noConnectionView.visibility = View.VISIBLE
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val connectivityManager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val network = connectivityManager.activeNetwork ?: return false
            val activeNetwork = connectivityManager.getNetworkCapabilities(network) ?: return false
            return activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                    activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                    activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
        } else {
            @Suppress("DEPRECATION")
            val networkInfo = connectivityManager.activeNetworkInfo ?: return false
            @Suppress("DEPRECATION")
            return networkInfo.isConnected
        }
    }

    // --- Funções AdMob ---

    private fun loadBannerAd() {
        val adRequest = AdRequest.Builder().build()
        adView.loadAd(adRequest)
        adView.adListener = object : AdListener() { /* Adicionar listener se necessário */ }
    }

    private fun loadInterstitialAd() {
        val adRequest = AdRequest.Builder().build()

        InterstitialAd.load(
            this,
            getString(R.string.admob_interstitial_id),
            adRequest,
            object : InterstitialAdLoadCallback() {
                override fun onAdFailedToLoad(adError: LoadAdError) {
                    Log.d(TAG, "Interstitial Ad failed to load: $adError")
                    mInterstitialAd = null
                }

                override fun onAdLoaded(interstitialAd: InterstitialAd) {
                    Log.d(TAG, "Interstitial Ad was loaded.")
                    mInterstitialAd = interstitialAd

                    // Configura callbacks para carregar um novo anúncio após o fechamento
                    mInterstitialAd?.fullScreenContentCallback = object: FullScreenContentCallback() {
                        override fun onAdDismissedFullScreenContent() {
                            Log.d(TAG, "Interstitial Ad was dismissed. Loading new ad.")
                            mInterstitialAd = null
                            loadInterstitialAd() // Recarrega imediatamente
                        }
                    }
                }
            })
    }

    // FUNÇÃO PARA MOSTRAR O ANÚNCIO (Chamada pela JSI)
    internal fun showInterstitialAd() {
        if (mInterstitialAd != null) {
            mInterstitialAd?.show(this)
        } else {
            Log.d(TAG, "The interstitial ad wasn't ready yet. Trying to reload.")
            loadInterstitialAd() // Tenta recarregar se não estava pronto
        }
    }

    // --- Sobrescritas de Ciclo de Vida para WebView ---
    override fun onPause() {
        super.onPause()
        webView.onPause()
        adView.pause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        adView.resume()
    }

    override fun onDestroy() {
        // Limpa a memória da WebView ao fechar
        webView.destroy()
        adView.destroy()
        super.onDestroy()
    }

    // --- Navegação ---

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}


// ----------------------------------------------------------------------------------
// CLASSE INTERFACE - Ponto de Comunicação entre Web e Android (JSI)
// ----------------------------------------------------------------------------------

class WebAppInterface(private val context: Context, private val activity: MainActivity) {

    // 1. Inicia o Serviço em Foreground (Notificação de Turno)
    @JavascriptInterface
    fun showShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        // Usa startForegroundService para iniciar o serviço
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    // 2. Para o Serviço em Foreground
    @JavascriptInterface
    fun hideShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        context.stopService(intent)
    }

    // 3. Abre a tela de configurações de notificação do app (para Android 13+)
    @JavascriptInterface
    fun openNotificationSettings() {
        // Executa na thread principal (necessário para operações de UI/Activity)
        activity.runOnUiThread {
            val intent = Intent().apply {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    action = Settings.ACTION_APP_NOTIFICATION_SETTINGS
                    putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                } else {
                    action = "android.settings.APP_NOTIFICATION_SETTINGS"
                    putExtra("app_package", context.packageName)
                    putExtra("app_uid", context.applicationInfo.uid)
                }
            }
            context.startActivity(intent)
        }
    }

    // 4. Dispara o Anúncio Intersticial (chamado no final do turno)
    @JavascriptInterface
    fun showInterstitialOnShiftEnd() {
        // Executa na thread principal (necessário para mostrar anúncios)
        activity.runOnUiThread {
            activity.showInterstitialAd()
        }
    }
}
