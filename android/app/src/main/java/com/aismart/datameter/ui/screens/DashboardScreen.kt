package com.aismart.datameter.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SignalCellularAlt
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.filled.Wifi
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.data.model.ForecastMetrics
import com.aismart.datameter.data.model.SimSlotConfig
import com.aismart.datameter.ui.strings.UiStrings
import com.aismart.datameter.ui.strings.formatBytes
import com.aismart.datameter.ui.strings.formatGb
import com.aismart.datameter.ui.theme.CriticalRed
import com.aismart.datameter.ui.theme.IndigoPrimary
import com.aismart.datameter.ui.theme.Sim1Blue
import com.aismart.datameter.ui.theme.Sim2Orange
import com.aismart.datameter.ui.theme.WarningAmber
import com.aismart.datameter.ui.theme.WifiGreen
import com.aismart.datameter.ui.viewmodel.DataMeterUiState
import java.time.LocalDate
import kotlin.math.max
import kotlin.math.min

@Composable
fun DashboardScreen(
    state: DataMeterUiState,
    strings: UiStrings,
    onSyncNow: () -> Unit,
    onOpenAppUsage: () -> Unit,
    onOpenManualEntry: () -> Unit,
    onGrantPermission: () -> Unit,
    onOpenDataSettings: () -> Unit,
    onDismissAlert: () -> Unit
) {
    val scroll = rememberScrollState()
    val monthPrefix = LocalDate.now().toString().substring(0, 7)
    val monthRecords = state.records.filter { it.date.startsWith(monthPrefix) }
    val today = state.todayRecord

    val todayTotal = (today?.mobileAggregateBytes ?: 0L) + (today?.wifiBytes ?: 0L)
    val monthTotal = monthRecords.sumOf { it.mobileAggregateBytes + it.wifiBytes }
    val dailyAvg = monthTotal / max(1, monthRecords.size)
    val peakDay = monthRecords.maxOfOrNull { it.mobileAggregateBytes + it.wifiBytes } ?: 0L
    val monthWifi = monthRecords.sumOf { it.wifiBytes }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(scroll)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Permission banner when PACKAGE_USAGE_STATS is not granted
        if (!state.hasUsagePermission) {
            Card(
                colors = CardDefaults.cardColors(containerColor = WarningAmber.copy(alpha = 0.14f)),
                shape = RoundedCornerShape(20.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Default.Warning, contentDescription = null, tint = WarningAmber)
                        Text(strings.permissionTitle, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                    Text(strings.permissionDesc, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Button(
                        onClick = onGrantPermission,
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text(strings.grantPermission, fontSize = 12.sp)
                    }
                }
            }
        }

        // Daily or Monthly Alert Banner with Data Settings shortcut
        state.alertBanner?.let { banner ->
            val tint = if (banner.isCritical) CriticalRed else WarningAmber
            Card(
                colors = CardDefaults.cardColors(containerColor = tint.copy(alpha = 0.14f)),
                shape = RoundedCornerShape(18.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(Icons.Default.Warning, contentDescription = null, tint = tint)
                        Text(banner.message, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = tint)
                    }
                    Row {
                        TextButton(onClick = onOpenDataSettings) {
                            Text(strings.openDataSettings, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                        TextButton(onClick = onDismissAlert) {
                            Text("OK", fontSize = 11.sp)
                        }
                    }
                }
            }
        }

        // Status Header + Sync Now
        Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(WifiGreen))
                    Text("NetworkStatsManager", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
                FilledTonalButton(
                    onClick = onSyncNow,
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(strings.syncNow, fontSize = 12.sp)
                }
            }
        }

        // Aggregate Indigo Hero Card
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(26.dp))
                .background(Brush.linearGradient(listOf(IndigoPrimary, Color(0xFF0F172A))))
                .padding(18.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column {
                        Text(strings.totalToday.uppercase(), fontSize = 11.sp, color = Color(0xFFC7D2FE), fontWeight = FontWeight.Medium)
                        Text(formatBytes(todayTotal), fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                    }
                    FilledTonalButton(
                        onClick = onOpenAppUsage,
                        colors = ButtonDefaults.filledTonalButtonColors(
                            containerColor = Color.White.copy(alpha = 0.18f),
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(50)
                    ) {
                        Icon(Icons.Default.Layers, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(strings.appUsage, fontSize = 12.sp)
                    }
                }
                HorizontalDivider(color = Color.White.copy(alpha = 0.14f))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    HeroMetric(strings.monthTotal, formatBytes(monthTotal))
                    HeroMetric(strings.dailyAverage, formatBytes(dailyAvg))
                    HeroMetric(strings.peakDay, formatBytes(peakDay))
                }
            }
        }

        // Aggregate mobile usage: Android does not reliably expose per-SIM byte counts to ordinary apps.
        MobileUsageCard(
            todayBytes = today?.mobileAggregateBytes ?: 0L,
            monthlyCapBytes = state.prefs.sim1.monthlyLimitBytes + state.prefs.sim2.monthlyLimitBytes,
            dailyLimitEnabled = state.prefs.mobileDailyLimitEnabled,
            dailyLimitBytes = state.prefs.mobileDailyLimitBytes,
            strings = strings
        )

        // Wi-Fi Card (Green)
        WifiUsageCard(
            today = today,
            monthWifiBytes = monthWifi,
            wifiCapBytes = state.prefs.wifi.monthlyLimitBytes,
            dailyLimitEnabled = state.prefs.wifiDailyLimitEnabled,
            dailyLimitBytes = state.prefs.wifiDailyLimitBytes,
            strings = strings
        )

        // Manual Entry Card
        Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(strings.manualEntry, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                OutlinedButton(onClick = onOpenManualEntry, shape = RoundedCornerShape(12.dp)) {
                    Text(strings.manualEntry, fontSize = 12.sp)
                }
            }
        }

        // Platform honesty notice
        Card(
            colors = CardDefaults.cardColors(containerColor = WarningAmber.copy(alpha = 0.10f)),
            shape = RoundedCornerShape(18.dp)
        ) {
            Text(
                text = strings.simNote,
                modifier = Modifier.padding(12.dp),
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@Composable
private fun HeroMetric(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(label, fontSize = 11.sp, color = Color(0xFFC7D2FE))
        Text(value, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color.White)
    }
}

@Composable
private fun MobileUsageCard(
    todayBytes: Long,
    monthlyCapBytes: Long,
    dailyLimitEnabled: Boolean,
    dailyLimitBytes: Long,
    strings: UiStrings
) {
    val monthUsed = todayBytes
    val dailyPct = if (dailyLimitEnabled && dailyLimitBytes > 0L) {
        (todayBytes.toDouble() / dailyLimitBytes.toDouble() * 100.0).toInt()
    } else 0
    val dailyProgress = if (dailyLimitEnabled && dailyLimitBytes > 0L) {
        min(1f, todayBytes.toFloat() / dailyLimitBytes.toFloat())
    } else 0f
    Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                Icon(Icons.Default.SignalCellularAlt, contentDescription = null, tint = Sim1Blue)
                Column(Modifier.weight(1f)) {
                    Text("Mobile Data (SIM 1 + SIM 2)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("Combined cellular usage", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Text(formatBytes(todayBytes), fontWeight = FontWeight.Bold, color = Sim1Blue)
            }
            if (dailyLimitEnabled && dailyLimitBytes > 0L) {
                val tint = when { dailyPct >= 100 -> CriticalRed; dailyPct >= 80 -> WarningAmber; else -> Sim1Blue }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Daily limit", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    Text("${formatBytes(todayBytes)} / ${formatBytes(dailyLimitBytes)} ($dailyPct%)", fontSize = 11.sp, color = tint, fontWeight = FontWeight.SemiBold)
                }
                LinearProgressIndicator(progress = { dailyProgress }, modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(50)), color = tint, trackColor = MaterialTheme.colorScheme.surfaceVariant)
            }
            Text("Monthly combined cap: ${formatBytes(monthlyCapBytes)}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun SimUsageCard(
    sim: SimSlotConfig,
    todayBytes: Long,
    forecast: ForecastMetrics,
    accent: Color,
    strings: UiStrings
) {
    val monthPct = if (sim.monthlyLimitBytes > 0) {
        min(1f, forecast.currentMonthlyBytes.toFloat() / sim.monthlyLimitBytes.toFloat())
    } else 0f
    val animMonthPct by animateFloatAsState(targetValue = monthPct, label = "month_pct")
    val monthInt = (monthPct * 100).toInt()

    val barColor = when {
        monthInt >= 90 -> CriticalRed
        monthInt >= 75 -> WarningAmber
        else -> accent
    }

    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier.size(36.dp).clip(RoundedCornerShape(12.dp)).background(accent.copy(alpha = 0.14f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.SignalCellularAlt, contentDescription = null, tint = accent, modifier = Modifier.size(20.dp))
                    }
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(sim.name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Surface(color = accent.copy(alpha = 0.15f), shape = RoundedCornerShape(50)) {
                                Text(
                                    sim.carrierName,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = accent
                                )
                            }
                        }
                        Text("${strings.packExpiry}: ${sim.packExpiryDate}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text("$monthInt%", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = accent)
                    Text(strings.usedLabel, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }

            LinearProgressIndicator(
                progress = { animMonthPct },
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)),
                color = barColor,
                trackColor = MaterialTheme.colorScheme.surfaceVariant
            )

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatBox(
                    modifier = Modifier.weight(1f),
                    label = strings.todayLabel,
                    value = formatBytes(todayBytes),
                    sub = "${formatBytes(forecast.currentMonthlyBytes)} / ${formatGb(sim.monthlyLimitBytes)}",
                    subColor = MaterialTheme.colorScheme.onSurfaceVariant
                )
                StatBox(
                    modifier = Modifier.weight(1f),
                    label = strings.remainingData,
                    value = formatBytes(forecast.remainingAllowanceBytes),
                    sub = "${strings.dailyBudget}: ${formatBytes(forecast.recommendedDailyBudgetBytes)}",
                    subColor = accent
                )
            }

            // Individual Per-SIM Daily Limit Guard
            if (sim.dailyLimitEnabled && sim.dailyLimitBytes > 0L) {
                val rawDailyPct = ((todayBytes.toDouble() / sim.dailyLimitBytes.toDouble()) * 100.0).toInt()
                val clampedDaily = min(1f, todayBytes.toFloat() / sim.dailyLimitBytes.toFloat())
                val dailyColor = when {
                    rawDailyPct >= 100 -> CriticalRed
                    rawDailyPct >= 80 -> WarningAmber
                    else -> accent
                }
                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(strings.dailyLimitGuard, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            if (rawDailyPct >= 100) {
                                Surface(color = CriticalRed.copy(alpha = 0.15f), shape = RoundedCornerShape(50)) {
                                    Text(
                                        strings.dailyLimitReached,
                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = CriticalRed
                                    )
                                }
                            }
                        }
                        Text(
                            "${formatBytes(todayBytes)} / ${formatBytes(sim.dailyLimitBytes)} ($rawDailyPct%)",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = dailyColor
                        )
                    }
                    LinearProgressIndicator(
                        progress = { clampedDaily },
                        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(50)),
                        color = dailyColor,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
private fun WifiUsageCard(
    today: DailyUsageEntity?,
    monthWifiBytes: Long,
    wifiCapBytes: Long,
    dailyLimitEnabled: Boolean,
    dailyLimitBytes: Long,
    strings: UiStrings
) {
    val pct = if (wifiCapBytes > 0) min(1f, monthWifiBytes.toFloat() / wifiCapBytes.toFloat()) else 0f
    val pctInt = (pct * 100).toInt()

    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(
                        modifier = Modifier.size(36.dp).clip(RoundedCornerShape(12.dp)).background(WifiGreen.copy(alpha = 0.14f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Wifi, contentDescription = null, tint = WifiGreen, modifier = Modifier.size(20.dp))
                    }
                    Column {
                        Text(strings.wifiTitle, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text("${strings.monthlyCap}: ${formatGb(wifiCapBytes)}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Text("$pctInt%", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = WifiGreen)
            }

            LinearProgressIndicator(
                progress = { pct },
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)),
                color = WifiGreen,
                trackColor = MaterialTheme.colorScheme.surfaceVariant
            )
            if (dailyLimitEnabled && dailyLimitBytes > 0L) {
                val usedToday = today?.wifiBytes ?: 0L
                val dailyPct = (usedToday.toDouble() / dailyLimitBytes.toDouble() * 100.0).toInt()
                val dailyTint = when { dailyPct >= 100 -> CriticalRed; dailyPct >= 80 -> WarningAmber; else -> WifiGreen }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Daily Wi-Fi limit", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    Text("${formatBytes(usedToday)} / ${formatBytes(dailyLimitBytes)} ($dailyPct%)", fontSize = 11.sp, color = dailyTint, fontWeight = FontWeight.SemiBold)
                }
                LinearProgressIndicator(progress = { min(1f, usedToday.toFloat() / dailyLimitBytes.toFloat()) }, modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(50)), color = dailyTint, trackColor = MaterialTheme.colorScheme.surfaceVariant)
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatBox(modifier = Modifier.weight(1f), label = strings.todayLabel, value = formatBytes(today?.wifiBytes ?: 0L), sub = "", subColor = WifiGreen)
                StatBox(modifier = Modifier.weight(1f), label = strings.uploadLabel, value = formatBytes(today?.uploadBytes ?: 0L), sub = "", subColor = WarningAmber)
                StatBox(modifier = Modifier.weight(1f), label = strings.downloadLabel, value = formatBytes(today?.downloadBytes ?: 0L), sub = "", subColor = IndigoPrimary)
            }
        }
    }
}

@Composable
private fun StatBox(
    modifier: Modifier,
    label: String,
    value: String,
    sub: String,
    subColor: Color
) {
    Surface(
        modifier = modifier,
        color = MaterialTheme.colorScheme.surfaceVariant,
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(label, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, fontSize = 13.sp, fontWeight = FontWeight.Bold)
            if (sub.isNotEmpty()) {
                Text(sub, fontSize = 10.sp, color = subColor)
            }
        }
    }
}
