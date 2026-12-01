package com.aismart.datameter.data.preferences

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.aismart.datameter.data.model.NotificationConfig
import com.aismart.datameter.data.model.SimSlotConfig
import com.aismart.datameter.data.model.WifiConfig
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "ai_smart_data_meter_prefs")

data class AppPreferencesState(
    val language: String = "en",
    val themeMode: String = "system",
    val sim1: SimSlotConfig = defaultSim1(),
    val sim2: SimSlotConfig = defaultSim2(),
    val wifi: WifiConfig = WifiConfig(monthlyLimitBytes = 100L * 1024L * 1024L * 1024L),
    val mobileDailyLimitEnabled: Boolean = true,
    val mobileDailyLimitBytes: Long = 1024L * 1024L * 1024L,
    val wifiDailyLimitEnabled: Boolean = true,
    val wifiDailyLimitBytes: Long = 2L * 1024L * 1024L * 1024L,
    val notifications: NotificationConfig = NotificationConfig(
        enabled = true,
        alert50 = true,
        alert80 = true,
        alert100 = true
    ),
    val lastNotifiedTag: String = ""
) {
    companion object {
        private const val GB = 1024L * 1024L * 1024L
        private const val MB = 1024L * 1024L

        fun defaultSim1() = SimSlotConfig(
            id = "sim1",
            name = "SIM 1 (GP 4G)",
            carrierName = "Grameenphone",
            monthlyLimitBytes = 20L * GB,
            dailyLimitEnabled = true,
            dailyLimitBytes = 1024L * MB,
            billingCycleDay = 1,
            packExpiryDate = "2026-12-31"
        )

        fun defaultSim2() = SimSlotConfig(
            id = "sim2",
            name = "SIM 2 (BL 4G)",
            carrierName = "Banglalink",
            monthlyLimitBytes = 15L * GB,
            dailyLimitEnabled = true,
            dailyLimitBytes = 500L * MB,
            billingCycleDay = 1,
            packExpiryDate = "2026-12-31"
        )
    }
}

class SettingsDataStore(private val context: Context) {

    private object Keys {
        val LANGUAGE = stringPreferencesKey("language")
        val THEME_MODE = stringPreferencesKey("theme_mode")

        val SIM1_NAME = stringPreferencesKey("sim1_name")
        val SIM1_CARRIER = stringPreferencesKey("sim1_carrier")
        val SIM1_MONTHLY_LIMIT = longPreferencesKey("sim1_monthly_limit")
        val SIM1_DAILY_ENABLED = booleanPreferencesKey("sim1_daily_enabled")
        val SIM1_DAILY_LIMIT = longPreferencesKey("sim1_daily_limit")
        val SIM1_CYCLE_DAY = intPreferencesKey("sim1_cycle_day")
        val SIM1_EXPIRY = stringPreferencesKey("sim1_expiry")

        val SIM2_NAME = stringPreferencesKey("sim2_name")
        val SIM2_CARRIER = stringPreferencesKey("sim2_carrier")
        val SIM2_MONTHLY_LIMIT = longPreferencesKey("sim2_monthly_limit")
        val SIM2_DAILY_ENABLED = booleanPreferencesKey("sim2_daily_enabled")
        val SIM2_DAILY_LIMIT = longPreferencesKey("sim2_daily_limit")
        val SIM2_CYCLE_DAY = intPreferencesKey("sim2_cycle_day")
        val SIM2_EXPIRY = stringPreferencesKey("sim2_expiry")

        val WIFI_MONTHLY_LIMIT = longPreferencesKey("wifi_monthly_limit")
        val MOBILE_DAILY_ENABLED = booleanPreferencesKey("mobile_daily_enabled")
        val MOBILE_DAILY_LIMIT = longPreferencesKey("mobile_daily_limit")
        val WIFI_DAILY_ENABLED = booleanPreferencesKey("wifi_daily_enabled")
        val WIFI_DAILY_LIMIT = longPreferencesKey("wifi_daily_limit")

        val ALERTS_ENABLED = booleanPreferencesKey("alerts_enabled")
        val ALERT_50 = booleanPreferencesKey("alert_50")
        val ALERT_80 = booleanPreferencesKey("alert_80")
        val ALERT_100 = booleanPreferencesKey("alert_100")
        val LAST_NOTIFIED_TAG = stringPreferencesKey("last_notified_tag")
    }

    val preferencesFlow: Flow<AppPreferencesState> = context.dataStore.data.map { prefs ->
        val def1 = AppPreferencesState.defaultSim1()
        val def2 = AppPreferencesState.defaultSim2()

        AppPreferencesState(
            language = prefs[Keys.LANGUAGE] ?: "en",
            themeMode = prefs[Keys.THEME_MODE] ?: "system",
            sim1 = SimSlotConfig(
                id = "sim1",
                name = prefs[Keys.SIM1_NAME] ?: def1.name,
                carrierName = prefs[Keys.SIM1_CARRIER] ?: def1.carrierName,
                monthlyLimitBytes = prefs[Keys.SIM1_MONTHLY_LIMIT] ?: def1.monthlyLimitBytes,
                dailyLimitEnabled = prefs[Keys.SIM1_DAILY_ENABLED] ?: def1.dailyLimitEnabled,
                dailyLimitBytes = prefs[Keys.SIM1_DAILY_LIMIT] ?: def1.dailyLimitBytes,
                billingCycleDay = prefs[Keys.SIM1_CYCLE_DAY] ?: def1.billingCycleDay,
                packExpiryDate = prefs[Keys.SIM1_EXPIRY] ?: def1.packExpiryDate
            ),
            sim2 = SimSlotConfig(
                id = "sim2",
                name = prefs[Keys.SIM2_NAME] ?: def2.name,
                carrierName = prefs[Keys.SIM2_CARRIER] ?: def2.carrierName,
                monthlyLimitBytes = prefs[Keys.SIM2_MONTHLY_LIMIT] ?: def2.monthlyLimitBytes,
                dailyLimitEnabled = prefs[Keys.SIM2_DAILY_ENABLED] ?: def2.dailyLimitEnabled,
                dailyLimitBytes = prefs[Keys.SIM2_DAILY_LIMIT] ?: def2.dailyLimitBytes,
                billingCycleDay = prefs[Keys.SIM2_CYCLE_DAY] ?: def2.billingCycleDay,
                packExpiryDate = prefs[Keys.SIM2_EXPIRY] ?: def2.packExpiryDate
            ),
            wifi = WifiConfig(
                monthlyLimitBytes = prefs[Keys.WIFI_MONTHLY_LIMIT] ?: (100L * 1024L * 1024L * 1024L)
            ),
            mobileDailyLimitEnabled = prefs[Keys.MOBILE_DAILY_ENABLED] ?: true,
            mobileDailyLimitBytes = prefs[Keys.MOBILE_DAILY_LIMIT] ?: (1024L * 1024L * 1024L),
            wifiDailyLimitEnabled = prefs[Keys.WIFI_DAILY_ENABLED] ?: true,
            wifiDailyLimitBytes = prefs[Keys.WIFI_DAILY_LIMIT] ?: (2L * 1024L * 1024L * 1024L),
            notifications = NotificationConfig(
                enabled = prefs[Keys.ALERTS_ENABLED] ?: true,
                alert50 = prefs[Keys.ALERT_50] ?: true,
                alert80 = prefs[Keys.ALERT_80] ?: true,
                alert100 = prefs[Keys.ALERT_100] ?: true
            ),
            lastNotifiedTag = prefs[Keys.LAST_NOTIFIED_TAG] ?: ""
        )
    }

    suspend fun setLanguage(language: String) {
        context.dataStore.edit { it[Keys.LANGUAGE] = language }
    }

    suspend fun setThemeMode(mode: String) {
        context.dataStore.edit { it[Keys.THEME_MODE] = mode }
    }

    suspend fun saveSim1(config: SimSlotConfig) {
        context.dataStore.edit {
            it[Keys.SIM1_NAME] = config.name
            it[Keys.SIM1_CARRIER] = config.carrierName
            it[Keys.SIM1_MONTHLY_LIMIT] = config.monthlyLimitBytes
            it[Keys.SIM1_DAILY_ENABLED] = config.dailyLimitEnabled
            it[Keys.SIM1_DAILY_LIMIT] = config.dailyLimitBytes
            it[Keys.SIM1_CYCLE_DAY] = config.billingCycleDay
            it[Keys.SIM1_EXPIRY] = config.packExpiryDate
        }
    }

    suspend fun saveSim2(config: SimSlotConfig) {
        context.dataStore.edit {
            it[Keys.SIM2_NAME] = config.name
            it[Keys.SIM2_CARRIER] = config.carrierName
            it[Keys.SIM2_MONTHLY_LIMIT] = config.monthlyLimitBytes
            it[Keys.SIM2_DAILY_ENABLED] = config.dailyLimitEnabled
            it[Keys.SIM2_DAILY_LIMIT] = config.dailyLimitBytes
            it[Keys.SIM2_CYCLE_DAY] = config.billingCycleDay
            it[Keys.SIM2_EXPIRY] = config.packExpiryDate
        }
    }

    suspend fun saveWifi(config: WifiConfig) {
        context.dataStore.edit {
            it[Keys.WIFI_MONTHLY_LIMIT] = config.monthlyLimitBytes
        }
    }

    suspend fun saveDailyLimits(mobileEnabled: Boolean, mobileBytes: Long, wifiEnabled: Boolean, wifiBytes: Long) {
        context.dataStore.edit { prefs ->
            prefs[Keys.MOBILE_DAILY_ENABLED] = mobileEnabled
            prefs[Keys.MOBILE_DAILY_LIMIT] = mobileBytes.coerceAtLeast(1L)
            prefs[Keys.WIFI_DAILY_ENABLED] = wifiEnabled
            prefs[Keys.WIFI_DAILY_LIMIT] = wifiBytes.coerceAtLeast(1L)
        }
    }

    suspend fun saveNotifications(config: NotificationConfig) {
        context.dataStore.edit {
            it[Keys.ALERTS_ENABLED] = config.enabled
            it[Keys.ALERT_50] = config.alert50
            it[Keys.ALERT_80] = config.alert80
            it[Keys.ALERT_100] = config.alert100
        }
    }

    suspend fun saveLastNotifiedTag(tag: String) {
        context.dataStore.edit {
            it[Keys.LAST_NOTIFIED_TAG] = tag
        }
    }
}
