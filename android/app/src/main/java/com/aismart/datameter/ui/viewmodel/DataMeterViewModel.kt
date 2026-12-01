package com.aismart.datameter.ui.viewmodel

import android.app.Application
import android.content.Intent
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aismart.datameter.data.forecasting.ForecastCalculator
import com.aismart.datameter.data.local.DailyUsageEntity
import com.aismart.datameter.data.local.DataMeterDatabase
import com.aismart.datameter.data.model.AppUsageItem
import com.aismart.datameter.data.model.ForecastMetrics
import com.aismart.datameter.data.model.NotificationConfig
import com.aismart.datameter.data.model.SimSlotConfig
import com.aismart.datameter.data.model.WifiConfig
import com.aismart.datameter.data.preferences.AppPreferencesState
import com.aismart.datameter.data.preferences.SettingsDataStore
import com.aismart.datameter.data.tracking.NetworkStatsMonitor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.ZoneId
import kotlin.random.Random

data class AlertBannerUi(
    val message: String,
    val isCritical: Boolean
)

data class DataMeterUiState(
    val prefs: AppPreferencesState = AppPreferencesState(),
    val records: List<DailyUsageEntity> = emptyList(),
    val todayRecord: DailyUsageEntity? = null,
    val forecast1: ForecastMetrics = ForecastCalculator.calculate(emptyList(), AppPreferencesState.defaultSim1()),
    val forecast2: ForecastMetrics = ForecastCalculator.calculate(emptyList(), AppPreferencesState.defaultSim2()),
    val hasUsagePermission: Boolean = false,
    val appUsageList: List<AppUsageItem> = emptyList(),
    val isLoadingApps: Boolean = false,
    val statusMessage: String? = null,
    val alertBanner: AlertBannerUi? = null
)

class DataMeterViewModel(application: Application) : AndroidViewModel(application) {

    private val db = DataMeterDatabase.getInstance(application)
    private val dao = db.dailyUsageDao()
    private val prefsStore = SettingsDataStore(application)

    private val _hasUsagePermission = MutableStateFlow(NetworkStatsMonitor.hasUsageAccessPermission(application))
    private val _appUsageList = MutableStateFlow<List<AppUsageItem>>(emptyList())
    private val _isLoadingApps = MutableStateFlow(false)
    private val _statusMessage = MutableStateFlow<String?>(null)
    private val _dismissedAlert = MutableStateFlow(false)

    val uiState: StateFlow<DataMeterUiState> = combine(
        prefsStore.preferencesFlow,
        dao.observeAllRecords(),
        _hasUsagePermission,
        _appUsageList,
        _isLoadingApps,
        _statusMessage,
        _dismissedAlert
    ) { values ->
        val prefs = values[0] as AppPreferencesState
        @Suppress("UNCHECKED_CAST")
        val records = values[1] as List<DailyUsageEntity>
        val hasPerm = values[2] as Boolean
        @Suppress("UNCHECKED_CAST")
        val appUsage = values[3] as List<AppUsageItem>
        val loadingApps = values[4] as Boolean
        val statusMsg = values[5] as String?
        val dismissed = values[6] as Boolean

        val todayStr = LocalDate.now().toString()
        val today = records.find { it.date == todayStr }
        val f1 = ForecastCalculator.calculate(records, prefs.sim1)
        val f2 = ForecastCalculator.calculate(records, prefs.sim2)

        val alert = if (!dismissed && prefs.notifications.enabled && today != null) {
            buildAlertBanner(prefs, today, f1, f2)
        } else null

        DataMeterUiState(
            prefs = prefs,
            records = records,
            todayRecord = today,
            forecast1 = f1,
            forecast2 = f2,
            hasUsagePermission = hasPerm,
            appUsageList = appUsage,
            isLoadingApps = loadingApps,
            statusMessage = statusMsg,
            alertBanner = alert
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = DataMeterUiState()
    )

    init {
        refreshPermissionAndSync()
    }

    fun refreshPermissionAndSync() {
        val ctx = getApplication<Application>()
        val granted = NetworkStatsMonitor.hasUsageAccessPermission(ctx)
        _hasUsagePermission.value = granted
        if (granted) {
            syncNow()
        }
    }

    fun syncNow() {
        viewModelScope.launch {
            val ctx = getApplication<Application>()
            val granted = NetworkStatsMonitor.hasUsageAccessPermission(ctx)
            _hasUsagePermission.value = granted
            if (!granted) {
                _statusMessage.value = "Grant Usage Access permission first."
                return@launch
            }

            val snapshot = withContext(Dispatchers.IO) {
                NetworkStatsMonitor.queryTodayUsage(ctx)
            }
            if (snapshot != null) {
                val todayStr = LocalDate.now().toString()
                val existing = withContext(Dispatchers.IO) { dao.getRecordByDate(todayStr) }
                if (existing == null || !existing.isCorrection) {
                    // Android exposes reliable aggregate cellular usage to ordinary apps;
                    // per-SIM attribution is not generally available. Do not fabricate a 60/40 split.
                    val sim1Share = 0L
                    val sim2Share = 0L
                    withContext(Dispatchers.IO) {
                        dao.upsertRecord(
                            DailyUsageEntity(
                                date = todayStr,
                                timestamp = System.currentTimeMillis(),
                                sim1Bytes = sim1Share,
                                sim2Bytes = sim2Share,
                                mobileAggregateBytes = snapshot.mobileBytes,
                                wifiBytes = snapshot.wifiBytes,
                                uploadBytes = snapshot.uploadBytes,
                                downloadBytes = snapshot.downloadBytes,
                                dataSource = "system",
                                isCorrection = false,
                                notes = null,
                                lastSyncedAt = System.currentTimeMillis()
                            )
                        )
                    }
                }
                _dismissedAlert.value = false
            }
        }
    }

    fun loadAppUsage(isToday: Boolean) {
        viewModelScope.launch {
            _isLoadingApps.value = true
            val ctx = getApplication<Application>()
            val now = System.currentTimeMillis()
            val start = if (isToday) {
                LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            } else {
                LocalDate.now().withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            }
            val list = withContext(Dispatchers.IO) {
                NetworkStatsMonitor.queryAppUsage(ctx, start, now)
            }
            _appUsageList.value = list
            _isLoadingApps.value = false
        }
    }

    fun openUsageAccessSettings() {
        NetworkStatsMonitor.openUsageAccessSettings(getApplication())
    }

    fun openMobileDataSettings() {
        NetworkStatsMonitor.openMobileDataSettings(getApplication())
    }

    fun setLanguage(lang: String) {
        viewModelScope.launch { prefsStore.setLanguage(lang) }
    }

    fun setThemeMode(mode: String) {
        viewModelScope.launch { prefsStore.setThemeMode(mode) }
    }

    fun saveSim1(config: SimSlotConfig) {
        viewModelScope.launch {
            prefsStore.saveSim1(config)
            _dismissedAlert.value = false
            _statusMessage.value = "${config.name} updated"
        }
    }

    fun saveSim2(config: SimSlotConfig) {
        viewModelScope.launch {
            prefsStore.saveSim2(config)
            _dismissedAlert.value = false
            _statusMessage.value = "${config.name} updated"
        }
    }

    fun saveWifi(config: WifiConfig) {
        viewModelScope.launch {
            prefsStore.saveWifi(config)
            _statusMessage.value = "Wi-Fi settings updated"
        }
    }

    fun saveDailyLimits(mobileEnabled: Boolean, mobileMb: Long, wifiEnabled: Boolean, wifiMb: Long) {
        viewModelScope.launch {
            val mb = 1024L * 1024L
            prefsStore.saveDailyLimits(mobileEnabled, mobileMb * mb, wifiEnabled, wifiMb * mb)
            _dismissedAlert.value = false
            _statusMessage.value = "Daily limits updated"
        }
    }

    fun saveNotifications(config: NotificationConfig) {
        viewModelScope.launch {
            prefsStore.saveNotifications(config)
            _dismissedAlert.value = false
        }
    }

    fun saveManualRecord(date: String, sim1Mb: Long, sim2Mb: Long, wifiMb: Long, isCorrection: Boolean) {
        viewModelScope.launch {
            val mb = 1024L * 1024L
            val s1 = sim1Mb * mb
            val s2 = sim2Mb * mb
            val wf = wifiMb * mb
            val total = s1 + s2 + wf
            withContext(Dispatchers.IO) {
                dao.upsertRecord(
                    DailyUsageEntity(
                        date = date,
                        timestamp = System.currentTimeMillis(),
                        sim1Bytes = s1,
                        sim2Bytes = s2,
                        mobileAggregateBytes = s1 + s2,
                        wifiBytes = wf,
                        uploadBytes = (total * 0.12).toLong(),
                        downloadBytes = (total * 0.88).toLong(),
                        dataSource = "manual",
                        isCorrection = isCorrection,
                        notes = null,
                        lastSyncedAt = System.currentTimeMillis()
                    )
                )
            }
            _dismissedAlert.value = false
            _statusMessage.value = "Record saved for $date"
        }
    }

    fun generateDemoRecords() {
        viewModelScope.launch {
            val mb = 1024L * 1024L
            val today = LocalDate.now()
            val demoList = (29 downTo 0).map { offset ->
                val date = today.minusDays(offset.toLong())
                val sim1 = (240 + Random.nextInt(480)) * mb
                val sim2 = (120 + Random.nextInt(320)) * mb
                val wifi = (700 + Random.nextInt(1800)) * mb
                val total = sim1 + sim2 + wifi
                DailyUsageEntity(
                    date = date.toString(),
                    timestamp = System.currentTimeMillis(),
                    sim1Bytes = sim1,
                    sim2Bytes = sim2,
                    mobileAggregateBytes = sim1 + sim2,
                    wifiBytes = wifi,
                    uploadBytes = (total * 0.14).toLong(),
                    downloadBytes = (total * 0.86).toLong(),
                    dataSource = "demo",
                    isCorrection = false,
                    notes = null,
                    lastSyncedAt = System.currentTimeMillis()
                )
            }
            withContext(Dispatchers.IO) {
                dao.upsertAll(demoList)
            }
            _dismissedAlert.value = false
            _statusMessage.value = "30-day demo records added"
        }
    }

    fun clearDemoRecords() {
        viewModelScope.launch {
            withContext(Dispatchers.IO) {
                dao.deleteBySource("demo")
            }
            _statusMessage.value = "Demo records removed"
        }
    }

    fun purgeOldRecords() {
        viewModelScope.launch {
            val cutoff = LocalDate.now().minusDays(90).toString()
            withContext(Dispatchers.IO) {
                dao.deleteOlderThan(cutoff)
            }
            _statusMessage.value = "Records older than 90 days pruned"
        }
    }

    fun shareExport(isCsv: Boolean) {
        val records = uiState.value.records
        val content = if (isCsv) {
            buildString {
                appendLine("date,sim1_bytes,sim2_bytes,mobile_bytes,wifi_bytes,upload_bytes,download_bytes,source")
                records.forEach {
                    appendLine("${it.date},${it.sim1Bytes},${it.sim2Bytes},${it.mobileAggregateBytes},${it.wifiBytes},${it.uploadBytes},${it.downloadBytes},${it.dataSource}")
                }
            }
        } else {
            buildString {
                appendLine("[")
                records.forEachIndexed { idx, r ->
                    val comma = if (idx < records.lastIndex) "," else ""
                    appendLine("  {\"date\":\"${r.date}\",\"sim1Bytes\":${r.sim1Bytes},\"sim2Bytes\":${r.sim2Bytes},\"wifiBytes\":${r.wifiBytes},\"source\":\"${r.dataSource}\"}$comma")
                }
                appendLine("]")
            }
        }

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = if (isCsv) "text/csv" else "application/json"
            putExtra(Intent.EXTRA_SUBJECT, if (isCsv) "data-meter-history.csv" else "data-meter-history.json")
            putExtra(Intent.EXTRA_TEXT, content)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        val chooser = Intent.createChooser(intent, "Export Usage History").apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        getApplication<Application>().startActivity(chooser)
    }

    fun dismissAlert() {
        _dismissedAlert.value = true
    }

    fun clearStatusMessage() {
        _statusMessage.value = null
    }

    private fun buildAlertBanner(
        prefs: AppPreferencesState,
        today: DailyUsageEntity,
        f1: ForecastMetrics,
        f2: ForecastMetrics
    ): AlertBannerUi? {
        if (prefs.sim1.dailyLimitEnabled && prefs.sim1.dailyLimitBytes > 0) {
            val pct = (today.sim1Bytes.toDouble() / prefs.sim1.dailyLimitBytes) * 100.0
            if (pct >= 100.0 && prefs.notifications.alert100) {
                return AlertBannerUi("${prefs.sim1.name}: Daily limit reached (${pct.toInt()}%)", true)
            }
            if (pct >= 80.0 && prefs.notifications.alert80) {
                return AlertBannerUi("${prefs.sim1.name}: ${pct.toInt()}% of daily limit used", false)
            }
        }
        if (prefs.sim2.dailyLimitEnabled && prefs.sim2.dailyLimitBytes > 0) {
            val pct = (today.sim2Bytes.toDouble() / prefs.sim2.dailyLimitBytes) * 100.0
            if (pct >= 100.0 && prefs.notifications.alert100) {
                return AlertBannerUi("${prefs.sim2.name}: Daily limit reached (${pct.toInt()}%)", true)
            }
            if (pct >= 80.0 && prefs.notifications.alert80) {
                return AlertBannerUi("${prefs.sim2.name}: ${pct.toInt()}% of daily limit used", false)
            }
        }
        val m1 = (f1.currentMonthlyBytes.toDouble() / prefs.sim1.monthlyLimitBytes.coerceAtLeast(1L)) * 100.0
        if (m1 >= 100.0 && prefs.notifications.alert100) {
            return AlertBannerUi("${prefs.sim1.name}: Monthly allowance exhausted!", true)
        }
        if (m1 >= 80.0 && prefs.notifications.alert80) {
            return AlertBannerUi("${prefs.sim1.name}: ${m1.toInt()}% of monthly limit used", false)
        }
        if (m1 >= 50.0 && prefs.notifications.alert50) {
            return AlertBannerUi("${prefs.sim1.name}: 50% monthly data threshold reached", false)
        }
        return null
    }
}
