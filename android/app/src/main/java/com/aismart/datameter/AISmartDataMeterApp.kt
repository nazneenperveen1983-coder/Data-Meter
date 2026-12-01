package com.aismart.datameter

import android.app.Application
import com.aismart.datameter.data.notifications.NotificationHelper
import com.aismart.datameter.data.workers.UsageSyncWorker

class AISmartDataMeterApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // Initialize Notification Channels
        NotificationHelper.createNotificationChannels(this)
        // Schedule WorkManager Periodic Sync & 90-day retention
        UsageSyncWorker.schedule(this)
    }
}
