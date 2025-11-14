
package com.lucraai.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class TurnoService : Service() {

    private val CHANNEL_ID = "TurnoServiceChannel"
    private val NOTIFICATION_ID = 1

    enum class Actions {
        START,
        STOP,
        UPDATE
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action
        
        when (action) {
            Actions.START.toString() -> {
                startForeground(NOTIFICATION_ID, createNotification("Turno em andamento..."))
            }
            Actions.STOP.toString() -> {
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
            Actions.UPDATE.toString() -> {
                val contentText = intent.getStringExtra("contentText") ?: "Turno em andamento..."
                updateNotification(contentText)
            }
        }
        
        return START_STICKY
    }

    private fun createNotification(contentText: String): Notification {
        val notificationIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this, 0, notificationIntent,
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("LucraAí")
            .setContentText(contentText)
            .setSmallIcon(R.drawable.ic_turno)
            .setContentIntent(pendingIntent)
            .setOnlyAlertOnce(true)
            .build()
    }

    private fun updateNotification(contentText: String) {
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val iconResId = if (contentText.contains("Pausado", ignoreCase = true)) R.drawable.ic_pausa else R.drawable.ic_turno
        
        val notificationIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(this, 0, notificationIntent, PendingIntent.FLAG_IMMUTABLE)

        val updatedNotification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("LucraAí")
            .setContentText(contentText)
            .setSmallIcon(iconResId)
            .setContentIntent(pendingIntent)
            .setOnlyAlertOnce(true)
            .build()
            
        notificationManager.notify(NOTIFICATION_ID, updatedNotification)
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val serviceChannel = NotificationChannel(
                CHANNEL_ID,
                "Canal do Serviço de Turno",
                NotificationManager.IMPORTANCE_DEFAULT
            )
            serviceChannel.setSound(null, null)
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(serviceChannel)
        }
    }

    override fun onBind(intent: Intent): IBinder? {
        return null
    }
}
