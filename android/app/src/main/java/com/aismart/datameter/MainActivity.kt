package com.aismart.datameter

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.repeatOnLifecycle
import kotlinx.coroutines.delay
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.viewmodel.compose.viewModel
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.ui.screens.AnalyticsScreen
import com.aismart.datameter.ui.screens.AppUsageScreen
import com.aismart.datameter.ui.screens.DashboardScreen
import com.aismart.datameter.ui.screens.HistoryScreen
import com.aismart.datameter.ui.screens.ManualEntryDialog
import com.aismart.datameter.ui.screens.SettingsScreen
import com.aismart.datameter.ui.strings.stringsFor
import com.aismart.datameter.ui.theme.AISmartDataMeterTheme
import com.aismart.datameter.ui.viewmodel.DataMeterViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val viewModel: DataMeterViewModel = viewModel()
            val state by viewModel.uiState.collectAsState()
            val strings = remember(state.prefs.language) { stringsFor(state.prefs.language) }
            val context = LocalContext.current
            val lifecycleOwner = LocalLifecycleOwner.current

            val notifLauncher = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.RequestPermission(),
                onResult = { }
            )

            LaunchedEffect(Unit) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val granted = ContextCompat.checkSelfPermission(
                        context,
                        Manifest.permission.POST_NOTIFICATIONS
                    ) == PackageManager.PERMISSION_GRANTED
                    if (!granted) {
                        notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    }
                }
            }

            DisposableEffect(lifecycleOwner) {
                val observer = LifecycleEventObserver { _, event ->
                    if (event == Lifecycle.Event.ON_RESUME) {
                        viewModel.refreshPermissionAndSync()
                    }
                }
                lifecycleOwner.lifecycle.addObserver(observer)
                onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
            }

            // Refresh approximately every 15 seconds while the app is visible.
            // Android's NetworkStatsManager may update its underlying counters with some delay.
            LaunchedEffect(lifecycleOwner) {
                lifecycleOwner.lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
                    while (true) {
                        viewModel.syncNow()
                        delay(15_000L)
                    }
                }
            }

            val snackbarHostState = remember { SnackbarHostState() }
            LaunchedEffect(state.statusMessage) {
                state.statusMessage?.let { msg ->
                    snackbarHostState.showSnackbar(msg)
                    viewModel.clearStatusMessage()
                }
            }

            AISmartDataMeterTheme(themeMode = state.prefs.themeMode) {
                var selectedTab by remember { mutableIntStateOf(0) }
                var showAppUsage by remember { mutableStateOf(false) }
                var showManualDialog by remember { mutableStateOf(false) }
                var editingRecord by remember { mutableStateOf<DailyUsageEntity?>(null) }

                Scaffold(
                    modifier = Modifier.fillMaxSize(),
                    snackbarHost = { SnackbarHost(snackbarHostState) },
                    bottomBar = {
                        if (!showAppUsage) {
                            NavigationBar {
                                NavigationBarItem(
                                    selected = selectedTab == 0,
                                    onClick = { selectedTab = 0 },
                                    icon = { Icon(Icons.Default.Dashboard, contentDescription = null) },
                                    label = { Text(strings.dashboard) }
                                )
                                NavigationBarItem(
                                    selected = selectedTab == 1,
                                    onClick = { selectedTab = 1 },
                                    icon = { Icon(Icons.Default.History, contentDescription = null) },
                                    label = { Text(strings.history) }
                                )
                                NavigationBarItem(
                                    selected = selectedTab == 2,
                                    onClick = { selectedTab = 2 },
                                    icon = { Icon(Icons.Default.BarChart, contentDescription = null) },
                                    label = { Text(strings.analytics) }
                                )
                                NavigationBarItem(
                                    selected = selectedTab == 3,
                                    onClick = { selectedTab = 3 },
                                    icon = { Icon(Icons.Default.Settings, contentDescription = null) },
                                    label = { Text(strings.settings) }
                                )
                            }
                        }
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                        if (showAppUsage) {
                            AppUsageScreen(
                                state = state,
                                strings = strings,
                                onLoadPeriod = { isToday -> viewModel.loadAppUsage(isToday) },
                                onBack = { showAppUsage = false }
                            )
                        } else {
                            when (selectedTab) {
                                0 -> DashboardScreen(
                                    state = state,
                                    strings = strings,
                                    onSyncNow = { viewModel.syncNow() },
                                    onOpenAppUsage = { showAppUsage = true },
                                    onOpenManualEntry = {
                                        editingRecord = null
                                        showManualDialog = true
                                    },
                                    onGrantPermission = { viewModel.openUsageAccessSettings() },
                                    onOpenDataSettings = { viewModel.openMobileDataSettings() },
                                    onDismissAlert = { viewModel.dismissAlert() }
                                )
                                1 -> HistoryScreen(
                                    state = state,
                                    strings = strings,
                                    onExportCsv = { viewModel.shareExport(true) },
                                    onExportJson = { viewModel.shareExport(false) },
                                    onAddManualEntry = {
                                        editingRecord = null
                                        showManualDialog = true
                                    },
                                    onEditRecord = { record ->
                                        editingRecord = record
                                        showManualDialog = true
                                    }
                                )
                                2 -> AnalyticsScreen(state = state, strings = strings)
                                else -> SettingsScreen(
                                    state = state,
                                    strings = strings,
                                    onLanguageChange = { viewModel.setLanguage(it) },
                                    onThemeChange = { viewModel.setThemeMode(it) },
                                    onSaveSim1 = { viewModel.saveSim1(it) },
                                    onSaveSim2 = { viewModel.saveSim2(it) },
                                    onSaveWifi = { viewModel.saveWifi(it) },
                                    onSaveDailyLimits = { mobileEnabled, mobileMb, wifiEnabled, wifiMb -> viewModel.saveDailyLimits(mobileEnabled, mobileMb, wifiEnabled, wifiMb) },
                                    onSaveNotifications = { viewModel.saveNotifications(it) },
                                    onPurgeOld = { viewModel.purgeOldRecords() },
                                    onGenerateDemo = { viewModel.generateDemoRecords() },
                                    onClearDemo = { viewModel.clearDemoRecords() },
                                    onGrantPermission = { viewModel.openUsageAccessSettings() },
                                    onOpenDataSettings = { viewModel.openMobileDataSettings() }
                                )
                            }
                        }
                    }
                }

                if (showManualDialog) {
                    ManualEntryDialog(
                        initial = editingRecord,
                        strings = strings,
                        onDismiss = { showManualDialog = false },
                        onSave = { date, s1, s2, wf, corr ->
                            viewModel.saveManualRecord(date, s1, s2, wf, corr)
                            showManualDialog = false
                        }
                    )
                }
            }
        }
    }
}
