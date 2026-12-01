package com.aismart.datameter.data.forecasting

import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.data.model.ForecastMetrics
import com.aismart.datameter.data.model.SimSlotConfig
import com.aismart.datameter.data.model.UsageTrend
import java.time.LocalDate
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.roundToLong

object ForecastCalculator {
    fun calculate(records: List<DailyUsageEntity>, sim: SimSlotConfig): ForecastMetrics {
        val today = LocalDate.now()
        val daysInMonth = today.lengthOfMonth()
        val dayOfMonth = today.dayOfMonth
        val daysRemainingInCycle = max(1, daysInMonth - dayOfMonth + 1)

        val monthPrefix = today.toString().substring(0, 7) // yyyy-MM
        val monthRecords = records.filter { it.date.startsWith(monthPrefix) }

        val getSimBytes: (DailyUsageEntity) -> Long = { r ->
            if (sim.id == "sim1") r.sim1Bytes else r.sim2Bytes
        }

        val currentMonthlyBytes = monthRecords.sumOf(getSimBytes)
        val activeDays = max(1, monthRecords.size)
        val dailyAverageBytes = currentMonthlyBytes / activeDays

        val recent = monthRecords.takeLast(7)
        val recentAvg = if (recent.isNotEmpty()) recent.sumOf(getSimBytes) / recent.size else dailyAverageBytes

        val trend = when {
            recentAvg > (dailyAverageBytes * 1.12).toLong() -> UsageTrend.INCREASING
            recentAvg < (dailyAverageBytes * 0.88).toLong() -> UsageTrend.DECREASING
            else -> UsageTrend.STABLE
        }

        val weightedRate = (dailyAverageBytes * 0.55 + recentAvg * 0.45).roundToLong()
        val projectedMonthEndBytes = currentMonthlyBytes + weightedRate * (daysRemainingInCycle - 1)
        val remainingAllowanceBytes = max(0L, sim.monthlyLimitBytes - currentMonthlyBytes)
        val recommendedDailyBudgetBytes = remainingAllowanceBytes / daysRemainingInCycle

        val estimatedExhaustionDays = if (weightedRate > 0L && remainingAllowanceBytes > 0L) {
            (remainingAllowanceBytes.toDouble() / weightedRate.toDouble()).roundToInt()
        } else null

        val confidenceScore = min(95, 50 + monthRecords.size * 2)

        return ForecastMetrics(
            currentMonthlyBytes = currentMonthlyBytes,
            dailyAverageBytes = dailyAverageBytes,
            projectedMonthEndBytes = projectedMonthEndBytes,
            remainingAllowanceBytes = remainingAllowanceBytes,
            recommendedDailyBudgetBytes = recommendedDailyBudgetBytes,
            daysRemainingInCycle = daysRemainingInCycle,
            estimatedExhaustionDays = estimatedExhaustionDays,
            confidenceScore = confidenceScore,
            trend = trend
        )
    }
}
