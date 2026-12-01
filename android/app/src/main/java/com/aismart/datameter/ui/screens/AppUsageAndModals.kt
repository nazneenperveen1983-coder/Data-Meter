package com.aismart.datameter.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.ui.strings.UiStrings
import com.aismart.datameter.ui.strings.formatBytes
import com.aismart.datameter.ui.theme.Sim1Blue
import com.aismart.datameter.ui.theme.WifiGreen
import com.aismart.datameter.ui.viewmodel.DataMeterUiState
import java.time.LocalDate

@Composable
fun AppUsageScreen(
    state: DataMeterUiState,
    strings: UiStrings,
    onLoadPeriod: (Boolean) -> Unit,
    onBack: () -> Unit
) {
    var isToday by remember { mutableStateOf(true) }
    var search by remember { mutableStateOf("") }

    LaunchedEffect(isToday) {
        onLoadPeriod(isToday)
    }

    val filtered = remember(state.appUsageList, search) {
        if (search.isBlank()) state.appUsageList
        else state.appUsageList.filter {
            it.appName.contains(search, ignoreCase = true) ||
                it.packageName.contains(search, ignoreCase = true)
        }
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = strings.back)
            }
            Text(strings.appUsage, fontWeight = FontWeight.Bold, fontSize = 18.sp)
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(selected = isToday, onClick = { isToday = true }, label = { Text(strings.todayLabel) })
            FilterChip(selected = !isToday, onClick = { isToday = false }, label = { Text(strings.monthTotal) })
        }

        OutlinedTextField(
            value = search,
            onValueChange = { search = it },
            placeholder = { Text(strings.searchApps, fontSize = 13.sp) },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            shape = RoundedCornerShape(16.dp)
        )

        if (state.isLoadingApps) {
            Box(modifier = Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
        } else if (filtered.isEmpty()) {
            Box(modifier = Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                Text(strings.noApps, color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 13.sp)
            }
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(filtered, key = { it.packageName }) { item ->
                    Card(shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(item.appName, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(
                                    "Mobile: ${formatBytes(item.mobileBytes)} • Wi-Fi: ${formatBytes(item.wifiBytes)}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(formatBytes(item.totalBytes), fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Sim1Blue)
                                Text("Wi-Fi ${formatBytes(item.wifiBytes)}", fontSize = 10.sp, color = WifiGreen)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ManualEntryDialog(
    initial: DailyUsageEntity?,
    strings: UiStrings,
    onDismiss: () -> Unit,
    onSave: (date: String, sim1Mb: Long, sim2Mb: Long, wifiMb: Long, isCorrection: Boolean) -> Unit
) {
    val mb = 1024L * 1024L
    var date by remember { mutableStateOf(initial?.date ?: LocalDate.now().toString()) }
    var sim1Mb by remember { mutableStateOf(((initial?.sim1Bytes ?: 0L) / mb).toString()) }
    var sim2Mb by remember { mutableStateOf(((initial?.sim2Bytes ?: 0L) / mb).toString()) }
    var wifiMb by remember { mutableStateOf(((initial?.wifiBytes ?: 0L) / mb).toString()) }
    var isCorrection by remember { mutableStateOf(initial != null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(strings.manualEntry, fontWeight = FontWeight.Bold, fontSize = 16.sp) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = date,
                    onValueChange = { date = it },
                    label = { Text("YYYY-MM-DD", fontSize = 11.sp) },
                    singleLine = true
                )
                OutlinedTextField(
                    value = sim1Mb,
                    onValueChange = { sim1Mb = it },
                    label = { Text("SIM 1 (MB)", fontSize = 11.sp) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                OutlinedTextField(
                    value = sim2Mb,
                    onValueChange = { sim2Mb = it },
                    label = { Text("SIM 2 (MB)", fontSize = 11.sp) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                OutlinedTextField(
                    value = wifiMb,
                    onValueChange = { wifiMb = it },
                    label = { Text("Wi-Fi (MB)", fontSize = 11.sp) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Correction", fontSize = 12.sp)
                    Checkbox(checked = isCorrection, onCheckedChange = { isCorrection = it })
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                onSave(
                    date.ifBlank { LocalDate.now().toString() },
                    (sim1Mb.toLongOrNull() ?: 0L).coerceAtLeast(0L),
                    (sim2Mb.toLongOrNull() ?: 0L).coerceAtLeast(0L),
                    (wifiMb.toLongOrNull() ?: 0L).coerceAtLeast(0L),
                    isCorrection
                )
            }) {
                Text(strings.save)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(strings.cancel)
            }
        }
    )
}
