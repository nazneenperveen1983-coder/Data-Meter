package com.aismart.datameter.data.workers

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.data.local.DataMeterDatabase
import com.aismart.datameter.data.notifications.NotificationHelper
import com.aismart.datameter.data.preferences.SettingsDataStore
import com.aismart.datameter.data.tracking.NetworkStatsMonitor
import kotlinx.coroutines.flow.first
import java.time.LocalDate
import java.util.concurrent.TimeUnit

class UsageSyncWorker(appContext: Context, params: WorkerParameters) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        val dao = DataMeterDatabase.getInstance(applicationContext).dailyUsageDao()
        val prefsStore = SettingsDataStore(applicationContext)
        val today = LocalDate.now().toString()
        dao.deleteOlderThan(LocalDate.now().minusDays(90).toString())

        val snapshot = NetworkStatsMonitor.queryTodayUsage(applicationContext)
        if (snapshot != null) {
            val existing = dao.getRecordByDate(today)
            if (existing == null || !existing.isCorrection) {
                dao.upsertRecord(DailyUsageEntity(
                    date = today,
                    timestamp = System.currentTimeMillis(),
                    sim1Bytes = 0L,
                    sim2Bytes = 0L,
                    mobileAggregateBytes = snapshot.mobileBytes,
                    wifiBytes = snapshot.wifiBytes,
                    uploadBytes = snapshot.uploadBytes,
                    downloadBytes = snapshot.downloadBytes,
                    dataSource = "system",
                    isCorrection = false,
                    notes = null,
                    lastSyncedAt = System.currentTimeMillis()
                ))
            }
        }

        val prefs = prefsStore.preferencesFlow.first()
        val record = dao.getRecordByDate(today)
        if (prefs.notifications.enabled && record != null) {
            checkLimit(today, "Mobile data", record.mobileAggregateBytes, prefs.mobileDailyLimitEnabled,
                prefs.mobileDailyLimitBytes, prefs.notifications.alert50, prefs.notifications.alert80, prefs.notifications.alert100,
                prefs.lastNotifiedTag, prefsStore::saveLastNotifiedTag, 1001)
            val latestTags = prefsStore.preferencesFlow.first().lastNotifiedTag
            checkLimit(today, "Wi-Fi", record.wifiBytes, prefs.wifiDailyLimitEnabled,
                prefs.wifiDailyLimitBytes, prefs.notifications.alert50, prefs.notifications.alert80, prefs.notifications.alert100,
                latestTags, prefsStore::saveLastNotifiedTag, 1002)
        }
        return Result.success()
    }

    private suspend fun checkLimit(
        date: String, label: String, used: Long, enabled: Boolean, limit: Long,
        alert50: Boolean, alert80: Boolean, alert100: Boolean, lastTags: String,
        saveTags: suspend (String) -> Unit, notificationId: Int
    ) {
        if (!enabled || limit <= 0L) return
        val pct = used.toDouble() / limit.toDouble() * 100.0
        val threshold = when {
            pct >= 100.0 && alert100 -> 100
            pct >= 80.0 && alert80 -> 80
            pct >= 50.0 && alert50 -> 50
            else -> return
        }
        val tag = "${date}_${label}_$threshold"
        if (lastTags.split('|').contains(tag)) return
        NotificationHelper.showThresholdAlert(
            context = applicationContext,
            title = "$label daily limit ${if (threshold == 100) "reached" else "warning"}",
            message = "You have used ${pct.toInt()}% of today's $label limit (${used / (1024L * 1024L)} MB of ${limit / (1024L * 1024L)} MB).",
            isCritical = threshold == 100,
            notificationId = notificationId
        )
        saveTags((lastTags.split('|').filter { it.isNotBlank() } + tag).takeLast(40).joinToString("|"))
    }

    companion object {
        private const val WORK_NAME = "ai_smart_data_meter_sync"
        fun schedule(context: Context) {
            val request = PeriodicWorkRequestBuilder<UsageSyncWorker>(15, TimeUnit.MINUTES).build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, request)
        }
    }
}
