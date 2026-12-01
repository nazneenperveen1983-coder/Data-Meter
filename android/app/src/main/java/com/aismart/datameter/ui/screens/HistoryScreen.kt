package com.aismart.datameter.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.ui.strings.UiStrings
import com.aismart.datameter.ui.strings.formatBytes
import com.aismart.datameter.ui.theme.Sim1Blue
import com.aismart.datameter.ui.theme.Sim2Orange
import com.aismart.datameter.ui.theme.WifiGreen
import com.aismart.datameter.ui.viewmodel.DataMeterUiState

@Composable
fun HistoryScreen(
    state: DataMeterUiState,
    strings: UiStrings,
    onExportCsv: () -> Unit,
    onExportJson: () -> Unit,
    onAddManualEntry: () -> Unit,
    onEditRecord: (DailyUsageEntity) -> Unit
) {
    var filterDays by remember { mutableIntStateOf(30) }
    val filtered = remember(state.records, filterDays) {
        state.records.takeLast(filterDays).reversed()
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(strings.historyTitle, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Text(strings.historySubtitle, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        FilledTonalIconButton(onClick = onAddManualEntry) {
                            Icon(Icons.Default.Add, contentDescription = strings.manualEntry)
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(7, 30, 90).forEach { days ->
                            FilterChip(
                                selected = filterDays == days,
                                onClick = { filterDays = days },
                                label = { Text("${days}d", fontSize = 12.sp) }
                            )
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = onExportCsv, modifier = Modifier.weight(1f), shape = RoundedCornerShape(14.dp)) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(strings.exportCsv, fontSize = 12.sp)
                        }
                        OutlinedButton(onClick = onExportJson, modifier = Modifier.weight(1f), shape = RoundedCornerShape(14.dp)) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(strings.exportJson, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        if (filtered.isEmpty()) {
            item {
                Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Box(modifier = Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                        Text(strings.noHistory, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 13.sp)
                    }
                }
            }
        } else {
            items(filtered, key = { it.date }) { record ->
                Card(
                    onClick = { onEditRecord(record) },
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(record.date, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Text(
                                formatBytes(record.mobileAggregateBytes + record.wifiBytes),
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Mobile total: ${formatBytes(record.mobileAggregateBytes)}", fontSize = 11.sp, color = Sim1Blue, fontWeight = FontWeight.Medium)
                            Text("Wi-Fi: ${formatBytes(record.wifiBytes)}", fontSize = 11.sp, color = WifiGreen, fontWeight = FontWeight.Medium)
                        }
                    }
                }
            }
        }
    }
}
