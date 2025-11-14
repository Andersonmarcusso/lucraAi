package app.lucraai.app

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.NotificationManagerCompat
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.MobileAds

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var noConnectionView: FrameLayout
    private lateinit var adView: AdView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Encontrar as visualizações pelo ID
        webView = findViewById(R.id.webView)
        noConnectionView = findViewById(R.id.no_connection_view)
        adView = findViewById(R.id.adView)

        // Inicializar o Mobile Ads SDK
        MobileAds.initialize(this) {}

        // Carregar o anúncio de banner
        val adRequest = AdRequest.Builder().build()
        adView.loadAd(adRequest)

        // Configurar a WebView
        setupWebView()

        // Monitorar a conectividade
        setupConnectivityMonitor()
    }

    override fun onResume() {
        super.onResume()
        // Notifica a WebView sobre o estado atual da permissão de notificação
        // toda vez que o app volta para o primeiro plano.
        checkAndNotifyPermissionStatus()
    }

    private fun setupWebView() {
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.userAgentString = System.getProperty("http.agent") + " LucraaiAndroidApp"
        webView.addJavascriptInterface(WebAppInterface(this), "Android")
        webView.loadUrl("https://lucraa-2gbj9.web.app/")
    }

    private fun setupConnectivityMonitor() {
        val connectivityManager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val networkCallback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                super.onAvailable(network)
                runOnUiThread {
                    webView.visibility = View.VISIBLE
                    noConnectionView.visibility = View.GONE
                }
            }

            override fun onLost(network: Network) {
                super.onLost(network)
                runOnUiThread {
                    webView.visibility = View.GONE
                    noConnectionView.visibility = View.VISIBLE
                }
            }
        }
        connectivityManager.registerDefaultNetworkCallback(networkCallback)
    }
    
    private fun checkAndNotifyPermissionStatus() {
        val areNotificationsEnabled = NotificationManagerCompat.from(this).areNotificationsEnabled()
        val status = if (areNotificationsEnabled) "'granted'" else "'denied'"
        val script = "window.dispatchEvent(new CustomEvent('androidPermissionChanged', { detail: { status: $status } }));"
        webView.post {
            webView.evaluateJavascript(script, null)
        }
    }
}

class WebAppInterface(private val context: Context) {
    @JavascriptInterface
    fun showShiftNotification() {
        val serviceIntent = Intent(context, TurnoService::class.java)
        context.startService(serviceIntent)
    }

    @JavascriptInterface
    fun hideShiftNotification() {
        val serviceIntent = Intent(context, TurnoService::class.java)
        context.stopService(serviceIntent)
    }
    
    @JavascriptInterface
    fun openNotificationSettings() {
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
