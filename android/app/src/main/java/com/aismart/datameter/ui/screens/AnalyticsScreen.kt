package com.aismart.datameter.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aismart.datameter.ui.strings.UiStrings
import com.aismart.datameter.ui.strings.formatBytes
import com.aismart.datameter.ui.theme.Sim1Blue
import com.aismart.datameter.ui.theme.Sim2Orange
import com.aismart.datameter.ui.theme.WifiGreen
import com.aismart.datameter.ui.viewmodel.DataMeterUiState
import kotlin.math.max

@Composable
fun AnalyticsScreen(
    state: DataMeterUiState,
    strings: UiStrings
) {
    val scroll = rememberScrollState()
    val totalMobile = state.records.sumOf { it.mobileAggregateBytes }
    val totalWifi = state.records.sumOf { it.wifiBytes }
    val grandTotal = max(1L, totalMobile + totalWifi)
    val recent7 = state.records.takeLast(7)

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(scroll).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(strings.analyticsTitle, fontWeight = FontWeight.Bold, fontSize = 18.sp)

        // Traffic Share Donut Chart using Compose Canvas
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(strings.trafficShare, fontWeight = FontWeight.Bold, fontSize = 14.sp)

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    Canvas(modifier = Modifier.size(130.dp)) {
                        val strokeWidth = 22.dp.toPx()
                        val mobileSweep = (totalMobile.toFloat() / grandTotal.toFloat()) * 360f
                        val wifiSweep = 360f - mobileSweep

                        var startAngle = -90f
                        listOf(
                            Sim1Blue to mobileSweep,
                            WifiGreen to wifiSweep
                        ).forEach { (color, sweep) ->
                            if (sweep > 0f) {
                                drawArc(
                                    color = color,
                                    startAngle = startAngle,
                                    sweepAngle = sweep,
                                    useCenter = false,
                                    style = Stroke(width = strokeWidth, cap = StrokeCap.Butt)
                                )
                                startAngle += sweep
                            }
                        }
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        LegendRow(Sim1Blue, "Mobile data (combined)", formatBytes(totalMobile))
                        LegendRow(WifiGreen, "Wi-Fi", formatBytes(totalWifi))
                    }
                }
            }
        }

        // Daily Comparison Bar Chart using Compose Canvas
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(strings.dailyComparison, fontWeight = FontWeight.Bold, fontSize = 14.sp)

                if (recent7.isEmpty()) {
                    Text(strings.noHistory, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    val maxDay = max(1L, recent7.maxOf { it.mobileAggregateBytes + it.wifiBytes })
                    Canvas(modifier = Modifier.fillMaxWidth().height(150.dp)) {
                        val slotWidth = size.width / recent7.size
                        val barWidth = (slotWidth * 0.45f).coerceAtMost(32.dp.toPx())
                        recent7.forEachIndexed { idx, rec ->
                            val x = idx * slotWidth + (slotWidth - barWidth) / 2f
                            val mobileH = (rec.mobileAggregateBytes.toFloat() / maxDay) * size.height
                            val wifiH = (rec.wifiBytes.toFloat() / maxDay) * size.height

                            var currentBottom = size.height
                            listOf(
                                Sim1Blue to mobileH,
                                WifiGreen to wifiH
                            ).forEach { (color, h) ->
                                if (h > 1f) {
                                    drawRoundRect(
                                        color = color,
                                        topLeft = Offset(x, currentBottom - h),
                                        size = Size(barWidth, h),
                                        cornerRadius = CornerRadius(6f, 6f)
                                    )
                                    currentBottom -= h
                                }
                            }
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        recent7.forEach { rec ->
                            Text(rec.date.takeLast(5), fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }

        // Intelligent On-Device Forecasting
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(strings.forecastTitle, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                ForecastRow(state.prefs.sim1.name, state.forecast1.projectedMonthEndBytes, state.forecast1.confidenceScore, Sim1Blue, strings)
                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                ForecastRow(state.prefs.sim2.name, state.forecast2.projectedMonthEndBytes, state.forecast2.confidenceScore, Sim2Orange, strings)
            }
        }
    }
}

@Composable
private fun LegendRow(color: Color, label: String, value: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(color))
        Column {
            Text(label, fontSize = 11.sp, fontWeight = FontWeight.Medium)
            Text(value, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun ForecastRow(
    title: String,
    projectedBytes: Long,
    confidence: Int,
    accent: Color,
    strings: UiStrings
) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Column {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = accent)
            Text("${strings.projectedMonthEnd}: ${formatBytes(projectedBytes)}", fontSize = 12.sp)
        }
        Surface(color = accent.copy(alpha = 0.14f), shape = RoundedCornerShape(50)) {
            Text(
                "${strings.confidenceScore}: $confidence%",
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                color = accent
            )
        }
    }
}
