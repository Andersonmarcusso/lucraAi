package com.lucraai.app

import android.content.Context
import android.content.Intent
import android.os.Build
import android.webkit.JavascriptInterface

class WebAppInterface(private val context: Context) {
    @JavascriptInterface
    fun showShiftNotification() {
        val intent = Intent(context, TurnoService::class.java)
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
}
