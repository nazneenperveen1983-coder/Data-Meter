package com.aismart.datameter.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.aismart.datameter.data.model.NotificationConfig
import com.aismart.datameter.data.model.SimSlotConfig
import com.aismart.datameter.data.model.WifiConfig
import com.aismart.datameter.ui.strings.UiStrings
import com.aismart.datameter.ui.theme.Sim1Blue
import com.aismart.datameter.ui.theme.Sim2Orange
import com.aismart.datameter.ui.theme.WifiGreen
import com.aismart.datameter.ui.viewmodel.DataMeterUiState

private const val GB = 1024L * 1024L * 1024L
private const val MB = 1024L * 1024L

@Composable
fun SettingsScreen(
    state: DataMeterUiState,
    strings: UiStrings,
    onLanguageChange: (String) -> Unit,
    onThemeChange: (String) -> Unit,
    onSaveSim1: (SimSlotConfig) -> Unit,
    onSaveSim2: (SimSlotConfig) -> Unit,
    onSaveWifi: (WifiConfig) -> Unit,
    onSaveDailyLimits: (Boolean, Long, Boolean, Long) -> Unit,
    onSaveNotifications: (NotificationConfig) -> Unit,
    onPurgeOld: () -> Unit,
    onGenerateDemo: () -> Unit,
    onClearDemo: () -> Unit,
    onGrantPermission: () -> Unit,
    onOpenDataSettings: () -> Unit
) {
    val scroll = rememberScrollState()
    val prefs = state.prefs

    var sim1Name by remember(prefs.sim1) { mutableStateOf(prefs.sim1.name) }
    var sim1Carrier by remember(prefs.sim1) { mutableStateOf(prefs.sim1.carrierName) }
    var sim1MonthlyGb by remember(prefs.sim1) { mutableStateOf((prefs.sim1.monthlyLimitBytes / GB).toString()) }
    var sim1DailyEnabled by remember(prefs.sim1) { mutableStateOf(prefs.sim1.dailyLimitEnabled) }
    var sim1DailyMb by remember(prefs.sim1) { mutableStateOf((prefs.sim1.dailyLimitBytes / MB).toString()) }
    var sim1Expiry by remember(prefs.sim1) { mutableStateOf(prefs.sim1.packExpiryDate) }

    var sim2Name by remember(prefs.sim2) { mutableStateOf(prefs.sim2.name) }
    var sim2Carrier by remember(prefs.sim2) { mutableStateOf(prefs.sim2.carrierName) }
    var sim2MonthlyGb by remember(prefs.sim2) { mutableStateOf((prefs.sim2.monthlyLimitBytes / GB).toString()) }
    var sim2DailyEnabled by remember(prefs.sim2) { mutableStateOf(prefs.sim2.dailyLimitEnabled) }
    var sim2DailyMb by remember(prefs.sim2) { mutableStateOf((prefs.sim2.dailyLimitBytes / MB).toString()) }
    var sim2Expiry by remember(prefs.sim2) { mutableStateOf(prefs.sim2.packExpiryDate) }

    var wifiLimitGb by remember(prefs.wifi) { mutableStateOf((prefs.wifi.monthlyLimitBytes / GB).toString()) }
    var mobileDailyEnabled by remember(prefs.mobileDailyLimitEnabled) { mutableStateOf(prefs.mobileDailyLimitEnabled) }
    var mobileDailyMb by remember(prefs.mobileDailyLimitBytes) { mutableStateOf((prefs.mobileDailyLimitBytes / MB).toString()) }
    var wifiDailyEnabled by remember(prefs.wifiDailyLimitEnabled) { mutableStateOf(prefs.wifiDailyLimitEnabled) }
    var wifiDailyMb by remember(prefs.wifiDailyLimitBytes) { mutableStateOf((prefs.wifiDailyLimitBytes / MB).toString()) }
    val hasDemo = state.records.any { it.dataSource == "demo" }

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(scroll).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(strings.settingsTitle, fontWeight = FontWeight.Bold, fontSize = 18.sp)

        // Language & Theme
        Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(strings.languageLabel, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = prefs.language == "en",
                        onClick = { onLanguageChange("en") },
                        label = { Text("English") }
                    )
                    FilterChip(
                        selected = prefs.language == "bn",
                        onClick = { onLanguageChange("bn") },
                        label = { Text("বাংলা (Bengali)") }
                    )
                }

                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Text(strings.themeLabel, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("system" to "System", "light" to "Light", "dark" to "Dark").forEach { (id, label) ->
                        FilterChip(
                            selected = prefs.themeMode == id,
                            onClick = { onThemeChange(id) },
                            label = { Text(label) }
                        )
                    }
                }
            }
        }

        // SIM 1 Configuration + Daily Limit
        SimConfigCard(
            title = strings.sim1Config,
            accent = Sim1Blue,
            name = sim1Name,
            onNameChange = { sim1Name = it },
            carrier = sim1Carrier,
            onCarrierChange = { sim1Carrier = it },
            monthlyGb = sim1MonthlyGb,
            onMonthlyGbChange = { sim1MonthlyGb = it },
            expiry = sim1Expiry,
            onExpiryChange = { sim1Expiry = it },
            dailyEnabled = sim1DailyEnabled,
            onDailyEnabledChange = { sim1DailyEnabled = it },
            dailyMb = sim1DailyMb,
            onDailyMbChange = { sim1DailyMb = it },
            strings = strings,
            onSave = {
                val mGb = (sim1MonthlyGb.toLongOrNull() ?: 20L).coerceAtLeast(1L)
                val dMb = (sim1DailyMb.toLongOrNull() ?: 1024L).coerceAtLeast(10L)
                onSaveSim1(
                    prefs.sim1.copy(
                        name = sim1Name.ifBlank { "SIM 1" },
                        carrierName = sim1Carrier.ifBlank { "Carrier" },
                        monthlyLimitBytes = mGb * GB,
                        dailyLimitEnabled = sim1DailyEnabled,
                        dailyLimitBytes = dMb * MB,
                        packExpiryDate = sim1Expiry
                    )
                )
            }
        )

        // SIM 2 (BL Orange) Configuration + Daily Limit
        SimConfigCard(
            title = strings.sim2Config,
            accent = Sim2Orange,
            name = sim2Name,
            onNameChange = { sim2Name = it },
            carrier = sim2Carrier,
            onCarrierChange = { sim2Carrier = it },
            monthlyGb = sim2MonthlyGb,
            onMonthlyGbChange = { sim2MonthlyGb = it },
            expiry = sim2Expiry,
            onExpiryChange = { sim2Expiry = it },
            dailyEnabled = sim2DailyEnabled,
            onDailyEnabledChange = { sim2DailyEnabled = it },
            dailyMb = sim2DailyMb,
            onDailyMbChange = { sim2DailyMb = it },
            strings = strings,
            onSave = {
                val mGb = (sim2MonthlyGb.toLongOrNull() ?: 15L).coerceAtLeast(1L)
                val dMb = (sim2DailyMb.toLongOrNull() ?: 500L).coerceAtLeast(10L)
                onSaveSim2(
                    prefs.sim2.copy(
                        name = sim2Name.ifBlank { "SIM 2" },
                        carrierName = sim2Carrier.ifBlank { "Banglalink" },
                        monthlyLimitBytes = mGb * GB,
                        dailyLimitEnabled = sim2DailyEnabled,
                        dailyLimitBytes = dMb * MB,
                        packExpiryDate = sim2Expiry
                    )
                )
            }
        )

        // Combined mobile and Wi-Fi daily limits
        Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                Text("Daily usage limits", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Mobile data limit", color = Sim1Blue, fontWeight = FontWeight.SemiBold)
                    Switch(checked = mobileDailyEnabled, onCheckedChange = { mobileDailyEnabled = it })
                }
                OutlinedTextField(value = mobileDailyMb, onValueChange = { mobileDailyMb = it.filter { ch -> ch.isDigit() } }, label = { Text("Mobile daily limit (MB)") }, enabled = mobileDailyEnabled, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.fillMaxWidth())
                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Wi-Fi daily limit", color = WifiGreen, fontWeight = FontWeight.SemiBold)
                    Switch(checked = wifiDailyEnabled, onCheckedChange = { wifiDailyEnabled = it })
                }
                OutlinedTextField(value = wifiDailyMb, onValueChange = { wifiDailyMb = it.filter { ch -> ch.isDigit() } }, label = { Text("Wi-Fi daily limit (MB)") }, enabled = wifiDailyEnabled, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.fillMaxWidth())
                Button(onClick = {
                    onSaveDailyLimits(mobileDailyEnabled, (mobileDailyMb.toLongOrNull() ?: 1024L).coerceAtLeast(1L), wifiDailyEnabled, (wifiDailyMb.toLongOrNull() ?: 2048L).coerceAtLeast(1L))
                }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) { Text("Save daily limits") }
                Text("Limits trigger alerts; Android does not allow this app to automatically switch off your network.", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }

        // Wi-Fi Cap & Alerts
        Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(strings.wifiLimitGb, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = WifiGreen)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = wifiLimitGb,
                        onValueChange = { wifiLimitGb = it },
                        modifier = Modifier.weight(1f),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true
                    )
                    Button(
                        onClick = {
                            val gb = (wifiLimitGb.toLongOrNull() ?: 100L).coerceAtLeast(1L)
                            onSaveWifi(WifiConfig(gb * GB))
                        },
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text(strings.saveChanges)
                    }
                }

                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Text(strings.alertPrefs, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                AlertToggleRow(strings.alert50, prefs.notifications.alert50) {
                    onSaveNotifications(prefs.notifications.copy(alert50 = it))
                }
                AlertToggleRow(strings.alert80, prefs.notifications.alert80) {
                    onSaveNotifications(prefs.notifications.copy(alert80 = it))
                }
                AlertToggleRow(strings.alert100, prefs.notifications.alert100) {
                    onSaveNotifications(prefs.notifications.copy(alert100 = it))
                }
                Text(strings.dailyLimitNote, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                OutlinedButton(onClick = onOpenDataSettings, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) {
                    Text(strings.openDataSettings)
                }
            }
        }

        // Storage, Demo & Permissions
        Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(strings.retentionTitle, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                OutlinedButton(onClick = onPurgeOld, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) {
                    Text(strings.purgeOld)
                }
                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Text(strings.demoModeTitle, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilledTonalButton(onClick = onGenerateDemo, modifier = Modifier.weight(1f), shape = RoundedCornerShape(14.dp)) {
                        Text(strings.generateDemo, fontSize = 12.sp)
                    }
                    if (hasDemo) {
                        OutlinedButton(onClick = onClearDemo, shape = RoundedCornerShape(14.dp)) {
                            Text(strings.clearDemo, fontSize = 12.sp)
                        }
                    }
                }
                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
                Button(onClick = onGrantPermission, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp)) {
                    Text(strings.grantPermission)
                }
            }
        }
    }
}

@Composable
private fun SimConfigCard(
    title: String,
    accent: Color,
    name: String,
    onNameChange: (String) -> Unit,
    carrier: String,
    onCarrierChange: (String) -> Unit,
    monthlyGb: String,
    onMonthlyGbChange: (String) -> Unit,
    expiry: String,
    onExpiryChange: (String) -> Unit,
    dailyEnabled: Boolean,
    onDailyEnabledChange: (Boolean) -> Unit,
    dailyMb: String,
    onDailyMbChange: (String) -> Unit,
    strings: UiStrings,
    onSave: () -> Unit
) {
    Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = accent)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = onNameChange,
                    label = { Text(strings.displayName, fontSize = 11.sp) },
                    modifier = Modifier.weight(1f),
                    singleLine = true
                )
                OutlinedTextField(
                    value = carrier,
                    onValueChange = onCarrierChange,
                    label = { Text(strings.carrierLabel, fontSize = 11.sp) },
                    modifier = Modifier.weight(1f),
                    singleLine = true
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = monthlyGb,
                    onValueChange = onMonthlyGbChange,
                    label = { Text(strings.monthlyLimitGb, fontSize = 11.sp) },
                    modifier = Modifier.weight(1f),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
                OutlinedTextField(
                    value = expiry,
                    onValueChange = onExpiryChange,
                    label = { Text(strings.packExpiryLabel, fontSize = 11.sp) },
                    modifier = Modifier.weight(1f),
                    singleLine = true
                )
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(strings.dailyLimitGuard, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                Switch(checked = dailyEnabled, onCheckedChange = onDailyEnabledChange)
            }
            if (dailyEnabled) {
                OutlinedTextField(
                    value = dailyMb,
                    onValueChange = onDailyMbChange,
                    label = { Text(strings.dailyLimitMbLabel, fontSize = 11.sp) },
                    modifier = Modifier.fillMaxWidth(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true
                )
            }

            Button(
                onClick = onSave,
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = accent),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text(strings.saveChanges)
            }
        }
    }
}

@Composable
private fun AlertToggleRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, fontSize = 12.sp)
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
