package com.aismart.datameter.data.model

enum class UsageTrend {
    INCREASING,
    STABLE,
    DECREASING
}

data class SimSlotConfig(
    val id: String,
    val name: String,
    val carrierName: String,
    val monthlyLimitBytes: Long,
    val dailyLimitEnabled: Boolean,
    val dailyLimitBytes: Long,
    val billingCycleDay: Int,
    val packExpiryDate: String
)

data class WifiConfig(
    val monthlyLimitBytes: Long
)

data class NotificationConfig(
    val enabled: Boolean,
    val alert50: Boolean,
    val alert80: Boolean,
    val alert100: Boolean
)

data class AppUsageItem(
    val packageName: String,
    val appName: String,
    val mobileBytes: Long,
    val wifiBytes: Long
) {
    val totalBytes: Long get() = mobileBytes + wifiBytes
}

data class ForecastMetrics(
    val currentMonthlyBytes: Long,
    val dailyAverageBytes: Long,
    val projectedMonthEndBytes: Long,
    val remainingAllowanceBytes: Long,
    val recommendedDailyBudgetBytes: Long,
    val daysRemainingInCycle: Int,
    val estimatedExhaustionDays: Int?,
    val confidenceScore: Int,
    val trend: UsageTrend
)

data class TodayNetworkSnapshot(
    val mobileBytes: Long,
    val wifiBytes: Long,
    val uploadBytes: Long,
    val downloadBytes: Long,
    val sim1CarrierDetected: String? = null,
    val sim2CarrierDetected: String? = null
)
