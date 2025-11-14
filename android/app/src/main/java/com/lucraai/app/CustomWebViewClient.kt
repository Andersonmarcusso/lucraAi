package com.lucraai.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.browser.customtabs.CustomTabsIntent

class CustomWebViewClient(private val context: Context) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
        val url = request?.url ?: return false

        // Identifica URLs de autenticação do Google
        if (url.host == "accounts.google.com") {
            // Abre no Custom Tab para um login seguro
            val customTabsIntent = CustomTabsIntent.Builder().build()
            customTabsIntent.launchUrl(context, url)
            return true // Indica que nós manipulamos o carregamento da URL
        }
        
        // Para todas as outras URLs, deixa a WebView carregar normalmente
        return false
    }
}
