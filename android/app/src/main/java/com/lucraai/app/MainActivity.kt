
package com.lucraai.app

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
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
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback

class MainActivity : AppCompatActivity() {

    private val WEB_URL = "https://lucraa-2gbj9.web.app/"
    private val TAG = "LucraAi"

    private lateinit var webView: WebView
    private lateinit var adView: AdView
    private lateinit var noConnectionView: View
    private var mInterstitialAd: InterstitialAd? = null
    private var isContentReady = false

    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted: Boolean ->
        if (isGranted) {
            Log.d(TAG, "Permissão para notificações CONCEDIDA.")
        } else {
            Log.d(TAG, "Permissão para notificações NEGADA.")
        }
        // Dispara o evento para o WebView saber da mudança (e chamar isNotificationEnabled)
        webView.evaluateJavascript("window.dispatchEvent(new Event('androidPermissionChanged'))", null)
    }

    // Função interna para checar se a permissão foi concedida.
    internal fun isNotificationPermissionGranted(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        } else {
            true // Em versões anteriores ao Android 13, a permissão é concedida por padrão.
        }
    }

    private fun askNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (!isNotificationPermissionGranted()) {
                Log.d(TAG, "Solicitando permissão para POST_NOTIFICATIONS.")
                requestPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        splashScreen.setKeepOnScreenCondition { !isContentReady }

        try {
            super.onCreate(savedInstanceState)
            setContentView(R.layout.activity_main)

            askNotificationPermission()

            MobileAds.initialize(this) {}

            webView = findViewById(R.id.webView)
            adView = findViewById(R.id.adView)
            noConnectionView = findViewById(R.id.no_connection_view)

            setupWebView()
            loadBannerAd()
            loadInterstitialAd()
            checkConnectionAndLoad()

        } catch (e: Exception) {
            Log.e(TAG, "ERRO FATAL NA INICIALIZAÇÃO DA ACTIVITY:", e)
            isContentReady = true
            throw e
        }
    }

    private fun setupWebView() {
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        val webSettings: WebSettings = webView.settings
        webSettings.javaScriptEnabled = true
        webSettings.domStorageEnabled = true
        webSettings.databaseEnabled = true
        webSettings.allowFileAccess = true
        webSettings.mediaPlaybackRequiresUserGesture = false
        webSettings.cacheMode = WebSettings.LOAD_DEFAULT
        webSettings.loadWithOverviewMode = true
        webSettings.useWideViewPort = true
        webSettings.setSupportZoom(false)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            webSettings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        }
        webView.addJavascriptInterface(WebAppInterface(this, this), "Android")
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url == WEB_URL || url == "$WEB_URL/") {
                    isContentReady = true
                    Log.d(TAG, "Página carregada com sucesso. Splash Screen liberada.")
                    // Dispara evento na conclusão do carregamento para checar o status inicial
                    webView.evaluateJavascript("window.dispatchEvent(new Event('androidPermissionChanged'))", null)
                }
            }

            override fun onReceivedError(view: WebView?, errorCode: Int, description: String?, failingUrl: String?) {
                super.onReceivedError(view, errorCode, description, failingUrl)
                Log.e(TAG, "ERRO DE CARREGAMENTO WebView: $errorCode - $description. URL: $failingUrl")
                if (failingUrl == WEB_URL || failingUrl == "$WEB_URL/") {
                    isContentReady = true
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, url: String): Boolean {
                if (url.startsWith(WEB_URL)) {
                    return false
                }
                Log.d(TAG, "Tentativa de abrir URL externa: $url. Usando CustomTabs.")
                try {
                    val builder = CustomTabsIntent.Builder()
                    val customTabsIntent = builder.build()
                    customTabsIntent.launchUrl(this@MainActivity, Uri.parse(url))
                    return true
                } catch (e: Exception) {
                    Log.e(TAG, "Erro ao usar CustomTabs, abrindo com Intent padrão.", e)
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                }
            }
        }
    }

    private fun checkConnectionAndLoad() {
        if (isNetworkAvailable()) {
            Log.d(TAG, "Conexão OK. Iniciando carregamento da WebView: $WEB_URL")
            webView.clearCache(true)
            webView.clearHistory()
            webView.visibility = View.VISIBLE
            adView.visibility = View.VISIBLE
            noConnectionView.visibility = View.GONE
            webView.loadUrl(WEB_URL)
        } else {
            Log.e(TAG, "Sem Conexão. Exibindo tela de erro.")
            webView.visibility = View.GONE
            adView.visibility = View.GONE
            noConnectionView.visibility = View.VISIBLE
            isContentReady = true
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

    private fun loadBannerAd() {
        val adRequest = AdRequest.Builder().build()
        adView.loadAd(adRequest)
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
                    mInterstitialAd?.fullScreenContentCallback = object: FullScreenContentCallback() {
                        override fun onAdDismissedFullScreenContent() {
                            Log.d(TAG, "Interstitial Ad was dismissed. Loading new ad.")
                            mInterstitialAd = null
                            loadInterstitialAd()
                        }
                    }
                }
            })
    }

    internal fun showInterstitialAd() {
        if (mInterstitialAd != null) {
            mInterstitialAd?.show(this)
        } else {
            Log.d(TAG, "The interstitial ad wasn't ready yet. Trying to reload.")
            loadInterstitialAd()
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
        adView.pause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        adView.resume()
        webView.evaluateJavascript("window.dispatchEvent(new Event('androidPermissionChanged'))", null)
    }

    override fun onDestroy() {
        webView.destroy()
        adView.destroy()
        super.onDestroy()
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}

class WebAppInterface(private val context: Context, private val activity: MainActivity) {
    
    @JavascriptInterface
    fun isNotificationEnabled(): String {
        val isGranted = activity.isNotificationPermissionGranted()
        val status = if (isGranted) "true" else "false"
        Log.d("LucraAi", "JS perguntou sobre a notificação. Retornando: $status")
        return status
    }

    @JavascriptInterface
    fun showShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        intent.action = TurnoService.Actions.START.toString()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    @JavascriptInterface
    fun hideShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
        context.stopService(intent)
    }

    @JavascriptInterface
    fun updateShiftNotification(contentText: String) {
        val intent = Intent(context, TurnoService::class.java).apply {
            action = TurnoService.Actions.UPDATE.toString()
            putExtra("contentText", contentText)
        }
        context.startService(intent)
    }

    @JavascriptInterface
    fun openNotificationSettings() {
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

    @JavascriptInterface
    fun showInterstitialOnShiftEnd() {
        activity.runOnUiThread {
            activity.showInterstitialAd()
        }
    }
}
