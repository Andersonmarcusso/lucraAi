package com.lucraai.app

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.lucraai.app.R

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var adView: AdView
    private lateinit var noConnectionView: View
    
    // VARIÁVEL PARA O ANÚNCIO INTERSTICIAL
    private var mInterstitialAd: InterstitialAd? = null
    
    // TAG para logs do Intersticial
    private val TAG = "LucraAiAdMob"

    override fun onCreate(savedInstanceState: Bundle?) {
        // Instala a SplashScreen
        installSplashScreen()

        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Inicializa o AdMob
        MobileAds.initialize(this) {}

        // Encontra as Views
        webView = findViewById(R.id.webview)
        adView = findViewById(R.id.adView)
        noConnectionView = findViewById(R.id.no_connection_view)

        // Carrega o anúncio de banner
        val adRequest = AdRequest.Builder().build()
        adView.loadAd(adRequest)
        
        // NOVO: Pré-carrega o anúncio Intersticial assim que o app inicia
        loadInterstitialAd()

        // Configura o WebView
        setupWebView()

        // Verifica a conexão e carrega o conteúdo
        checkConnectionAndLoad()
    }

    // FUNÇÃO PARA CARREGAR O ANÚNCIO INTERSTICIAL
    private fun loadInterstitialAd() {
        val adRequest = AdRequest.Builder().build()
        
        InterstitialAd.load(this, 
            getString(R.string.admob_interstitial_id), // ID puxado do strings.xml
            adRequest, 
            object : InterstitialAdLoadCallback() {
            override fun onAdFailedToLoad(adError: LoadAdError) {
                Log.d(TAG, adError.toString())
                mInterstitialAd = null
                // Tenta carregar novamente depois de um tempo
                // Nota: Em produção, você pode adicionar um temporizador de nova tentativa aqui.
            }

            override fun onAdLoaded(interstitialAd: InterstitialAd) {
                Log.d(TAG, "Ad was loaded.")
                mInterstitialAd = interstitialAd
                // Configura callbacks para quando o anúncio for fechado
                mInterstitialAd?.fullScreenContentCallback = object: FullScreenContentCallback() {
                    override fun onAdDismissedFullScreenContent() {
                        Log.d(TAG, "Ad was dismissed. Loading new ad.")
                        mInterstitialAd = null
                        // Garante que o próximo anúncio seja carregado imediatamente após o fechamento
                        loadInterstitialAd()
                    }
                }
            }
        })
    }

    // FUNÇÃO PARA MOSTRAR O ANÚNCIO (Chamada pelo JavascriptInterface)
    internal fun showInterstitialAd() {
        if (mInterstitialAd != null) {
            mInterstitialAd?.show(this)
        } else {
            Log.d(TAG, "The interstitial ad wasn't ready yet.")
            // Tenta carregar o anúncio caso ele não estivesse pronto
            loadInterstitialAd() 
        }
    }

    private fun setupWebView() {
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                // A página terminou de carregar
            }
        }
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        // NOVO: Passando a referência da MainActivity para que a interface possa chamar showInterstitialAd()
        webView.addJavascriptInterface(WebAppInterface(this, this), "Android") 
    }

    private fun checkConnectionAndLoad() {
        if (isNetworkAvailable()) {
            webView.visibility = View.VISIBLE
            adView.visibility = View.VISIBLE
            noConnectionView.visibility = View.GONE
            // Substitua pela URL da sua aplicação web
            webView.loadUrl("https://lucraa-2gbj9.web.app/")
        } else {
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
            return when {
                activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> true
                activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> true
                activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> true
                else -> false
            }
        } else {
            @Suppress("DEPRECATION")
            val networkInfo = connectivityManager.activeNetworkInfo ?: return false
            @Suppress("DEPRECATION")
            return networkInfo.isConnected
        }
    }
}

// Classe atualizada para receber a referência da MainActivity
class WebAppInterface(private val context: Context, private val activity: MainActivity) {
    
    // Método para acionar a notificação (já existente)
    @JavascriptInterface
    fun showShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    // Método para esconder a notificação (já existente)
    @JavascriptInterface
    fun hideShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        context.stopService(intent)
    }
    
    // NOVO: Método chamado pelo site quando o turno encerra
    @JavascriptInterface
    fun showInterstitialOnShiftEnd() {
        // Corre no thread principal (UI thread)
        activity.runOnUiThread {
            activity.showInterstitialAd() // <-- Agora pode acessar, pois não é mais 'private'
        }
    }
}
