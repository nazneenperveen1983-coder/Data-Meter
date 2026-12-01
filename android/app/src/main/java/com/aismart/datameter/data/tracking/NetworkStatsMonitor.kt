package com.aismart.datameter.data.tracking

import android.Manifest
import android.app.AppOpsManager
import android.app.usage.NetworkStats
import android.app.usage.NetworkStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.telephony.SubscriptionManager
import androidx.core.content.ContextCompat
import com.aismart.datameter.data.model.AppUsageItem
import com.aismart.datameter.data.model.TodayNetworkSnapshot
import java.time.LocalDate
import java.time.ZoneId

object NetworkStatsMonitor {

    fun hasUsageAccessPermission(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun openUsageAccessSettings(context: Context) {
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    fun openMobileDataSettings(context: Context) {
        val primary = Intent(Settings.ACTION_DATA_USAGE_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        val fallback = Intent(Settings.ACTION_WIRELESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            context.startActivity(primary)
        } catch (_: Exception) {
            try {
                context.startActivity(fallback)
            } catch (_: Exception) {
            }
        }
    }

    fun queryTodayUsage(context: Context): TodayNetworkSnapshot? {
        if (!hasUsageAccessPermission(context)) return null

        val networkStatsManager =
            context.getSystemService(Context.NETWORK_STATS_SERVICE) as? NetworkStatsManager
                ?: return null

        val startOfDayMillis = LocalDate.now()
            .atStartOfDay(ZoneId.systemDefault())
            .toInstant()
            .toEpochMilli()
        val nowMillis = System.currentTimeMillis()

        var mobileRx = 0L
        var mobileTx = 0L
        var wifiRx = 0L
        var wifiTx = 0L

        try {
            val mobileBucket = networkStatsManager.querySummaryForDevice(
                ConnectivityManager.TYPE_MOBILE,
                null,
                startOfDayMillis,
                nowMillis
            )
            mobileRx = mobileBucket.rxBytes
            mobileTx = mobileBucket.txBytes
        } catch (_: SecurityException) {
            return null
        } catch (_: Exception) {
        }

        try {
            val wifiBucket = networkStatsManager.querySummaryForDevice(
                ConnectivityManager.TYPE_WIFI,
                "",
                startOfDayMillis,
                nowMillis
            )
            wifiRx = wifiBucket.rxBytes
            wifiTx = wifiBucket.txBytes
        } catch (_: SecurityException) {
            return null
        } catch (_: Exception) {
        }

        val carriers = readActiveSimCarriers(context)

        return TodayNetworkSnapshot(
            mobileBytes = mobileRx + mobileTx,
            wifiBytes = wifiRx + wifiTx,
            uploadBytes = mobileTx + wifiTx,
            downloadBytes = mobileRx + wifiRx,
            sim1CarrierDetected = carriers.getOrNull(0),
            sim2CarrierDetected = carriers.getOrNull(1)
        )
    }

    fun queryAppUsage(context: Context, startTimeMillis: Long, endTimeMillis: Long): List<AppUsageItem> {
        if (!hasUsageAccessPermission(context)) return emptyList()

        val nsm = context.getSystemService(Context.NETWORK_STATS_SERVICE) as? NetworkStatsManager
            ?: return emptyList()
        val pm = context.packageManager

        val mobileByUid = HashMap<Int, Long>()
        val wifiByUid = HashMap<Int, Long>()

        try {
            val mobileStats = nsm.querySummary(
                ConnectivityManager.TYPE_MOBILE,
                null,
                startTimeMillis,
                endTimeMillis
            )
            val bucket = NetworkStats.Bucket()
            while (mobileStats.hasNextBucket()) {
                mobileStats.getNextBucket(bucket)
                val uid = bucket.uid
                if (uid > 0) {
                    mobileByUid[uid] = (mobileByUid[uid] ?: 0L) + bucket.rxBytes + bucket.txBytes
                }
            }
            mobileStats.close()
        } catch (_: Exception) {
        }

        try {
            val wifiStats = nsm.querySummary(
                ConnectivityManager.TYPE_WIFI,
                "",
                startTimeMillis,
                endTimeMillis
            )
            val bucket = NetworkStats.Bucket()
            while (wifiStats.hasNextBucket()) {
                wifiStats.getNextBucket(bucket)
                val uid = bucket.uid
                if (uid > 0) {
                    wifiByUid[uid] = (wifiByUid[uid] ?: 0L) + bucket.rxBytes + bucket.txBytes
                }
            }
            wifiStats.close()
        } catch (_: Exception) {
        }

        val allUids = (mobileByUid.keys + wifiByUid.keys).toSet()
        val installedApps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
            .associateBy { it.uid }

        return allUids.mapNotNull { uid ->
            val mobile = mobileByUid[uid] ?: 0L
            val wifi = wifiByUid[uid] ?: 0L
            if (mobile + wifi <= 0L) return@mapNotNull null

            val appInfo: ApplicationInfo? = installedApps[uid]
            val packageName = appInfo?.packageName ?: (pm.getPackagesForUid(uid)?.firstOrNull() ?: "uid.$uid")
            val label = appInfo?.let { pm.getApplicationLabel(it).toString() } ?: packageName

            AppUsageItem(
                packageName = packageName,
                appName = label,
                mobileBytes = mobile,
                wifiBytes = wifi
            )
        }.sortedByDescending { it.totalBytes }
    }

    private fun readActiveSimCarriers(context: Context): List<String> {
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_PHONE_STATE
        ) == PackageManager.PERMISSION_GRANTED
        if (!granted) return emptyList()

        return try {
            val subMgr = context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as? SubscriptionManager
            subMgr?.activeSubscriptionInfoList
                ?.sortedBy { it.simSlotIndex }
                ?.mapNotNull { it.carrierName?.toString()?.takeIf { name -> name.isNotBlank() } }
                ?: emptyList()
        } catch (_: SecurityException) {
            emptyList()
        } catch (_: Exception) {
            emptyList()
        }
    }
}
