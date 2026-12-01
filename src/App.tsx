/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  DailyUsageRecord, 
  SimSettings, 
  WifiSettings, 
  NotificationSettings, 
  LanguageCode, 
  ThemeMode 
} from './types/dataMeter';
import { 
  DataMeterStorage, 
  DEFAULT_SIM1, 
  DEFAULT_SIM2, 
  DEFAULT_WIFI, 
  DEFAULT_NOTIFICATIONS, 
  generateDemoRecords, 
  generateAppUsageData, 
  purgeRecordsOlderThan90Days 
} from './utils/storage';
import { calculateUsageForecast } from './utils/forecasting';
import { AndroidFrame } from './components/AndroidFrame';
import { DashboardScreen } from './components/DashboardScreen';
import { AppUsageScreen } from './components/AppUsageScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { ManualEntryModal } from './components/ManualEntryModal';
import { PermissionModal } from './components/PermissionModal';
import { translations } from './utils/localization';
import { formatBytes } from './utils/formatters';

export default function App() {
  // Localization & Theme
  const [lang, setLang] = useState<LanguageCode>(() => DataMeterStorage.loadLanguage());
  const [theme, setTheme] = useState<ThemeMode>(() => DataMeterStorage.loadTheme());

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'analytics' | 'settings'>('dashboard');
  const [isAppUsageOpen, setIsAppUsageOpen] = useState<boolean>(false);

  // Configuration State
  const [sim1, setSim1] = useState<SimSettings>(() => DataMeterStorage.loadSimSettings('sim1'));
  const [sim2, setSim2] = useState<SimSettings>(() => DataMeterStorage.loadSimSettings('sim2'));
  const [wifi, setWifi] = useState<WifiSettings>(() => DataMeterStorage.loadWifiSettings());
  const [notifications, setNotifications] = useState<NotificationSettings>(() => DataMeterStorage.loadNotifications());
  const [hasUsagePermission, setHasUsagePermission] = useState<boolean>(() => DataMeterStorage.loadUsagePermission());

  // Historical Records (Room DB simulation with 90-day retention)
  const [records, setRecords] = useState<DailyUsageRecord[]>(() => DataMeterStorage.loadRecords());
  const [lastSyncedAt, setLastSyncedAt] = useState<number>(Date.now());

  // Modals
  const [manualEntryTarget, setManualEntryTarget] = useState<DailyUsageRecord | null | 'new'>(null);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState<boolean>(false);

  // In-app Alert / Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dismissedAlert, setDismissedAlert] = useState<boolean>(false);

  const t = translations[lang];

  // Theme synchronization with HTML class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System default
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  // Today's record
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayRecord: DailyUsageRecord = useMemo(() => {
    const existing = records.find(r => r.date === todayStr);
    if (existing) return existing;
    return {
      id: `record_${todayStr}`,
      date: todayStr,
      timestamp: Date.now(),
      sim1Bytes: 1024 * 1024 * 480, // 480 MB
      sim2Bytes: 1024 * 1024 * 260, // 260 MB
      mobileAggregateBytes: 1024 * 1024 * 740,
      wifiBytes: 1024 * 1024 * 1420,
      uploadBytes: 1024 * 1024 * 180,
      downloadBytes: 1024 * 1024 * 1980,
      dataSource: 'system',
      lastSyncedAt: Date.now()
    };
  }, [records, todayStr]);

  // Forecast calculations
  const forecast1 = useMemo(() => calculateUsageForecast(records, sim1, sim1.billingCycleDay), [records, sim1]);
  const forecast2 = useMemo(() => calculateUsageForecast(records, sim2, sim2.billingCycleDay), [records, sim2]);

  // Reset dismissed state when limits or today's records change
  useEffect(() => {
    setDismissedAlert(false);
  }, [todayRecord.sim1Bytes, todayRecord.sim2Bytes, sim1.dailyLimitBytes, sim1.dailyLimitEnabled, sim2.dailyLimitBytes, sim2.dailyLimitEnabled, notifications]);

  // Smart threshold alert calculation (Daily SIM limits first, then monthly limits)
  const alertBanner = useMemo(() => {
    if (!notifications.enabled || dismissedAlert) return null;

    if (sim1.dailyLimitEnabled && sim1.dailyLimitBytes > 0) {
      const sim1DailyPct = (todayRecord.sim1Bytes / sim1.dailyLimitBytes) * 100;
      if (sim1DailyPct >= 100 && notifications.alert100) {
        return {
          severity: 'critical' as const,
          message: `${sim1.name}: ${t.daily_limit_reached} (${formatBytes(todayRecord.sim1Bytes).full} / ${formatBytes(sim1.dailyLimitBytes).full})`
        };
      }
      if (sim1DailyPct >= 80 && notifications.alert80) {
        return {
          severity: 'warning' as const,
          message: `${sim1.name}: ${sim1DailyPct.toFixed(0)}% of daily limit used (${formatBytes(todayRecord.sim1Bytes).full} / ${formatBytes(sim1.dailyLimitBytes).full})`
        };
      }
    }

    if (sim2.dailyLimitEnabled && sim2.dailyLimitBytes > 0) {
      const sim2DailyPct = (todayRecord.sim2Bytes / sim2.dailyLimitBytes) * 100;
      if (sim2DailyPct >= 100 && notifications.alert100) {
        return {
          severity: 'critical' as const,
          message: `${sim2.name}: ${t.daily_limit_reached} (${formatBytes(todayRecord.sim2Bytes).full} / ${formatBytes(sim2.dailyLimitBytes).full})`
        };
      }
      if (sim2DailyPct >= 80 && notifications.alert80) {
        return {
          severity: 'warning' as const,
          message: `${sim2.name}: ${sim2DailyPct.toFixed(0)}% of daily limit used (${formatBytes(todayRecord.sim2Bytes).full} / ${formatBytes(sim2.dailyLimitBytes).full})`
        };
      }
    }

    const sim1Pct = (forecast1.currentMonthlyBytes / sim1.monthlyLimitBytes) * 100;
    const sim2Pct = (forecast2.currentMonthlyBytes / sim2.monthlyLimitBytes) * 100;

    if (sim1Pct >= 100 && notifications.alert100) {
      return {
        severity: 'critical' as const,
        message: `${sim1.name}: 100% of monthly data limit exhausted! (${sim1Pct.toFixed(0)}%)`
      };
    } else if (sim2Pct >= 100 && notifications.alert100) {
      return {
        severity: 'critical' as const,
        message: `${sim2.name}: 100% of monthly data limit exhausted! (${sim2Pct.toFixed(0)}%)`
      };
    } else if (sim1Pct >= 80 && notifications.alert80) {
      return {
        severity: 'warning' as const,
        message: `${sim1.name}: High monthly usage warning (${sim1Pct.toFixed(0)}%)`
      };
    } else if (sim2Pct >= 80 && notifications.alert80) {
      return {
        severity: 'warning' as const,
        message: `${sim2.name}: High monthly usage warning (${sim2Pct.toFixed(0)}%)`
      };
    } else if (sim1Pct >= 50 && notifications.alert50) {
      return {
        severity: 'warning' as const,
        message: `${sim1.name}: You have used 50% of your monthly data allowance.`
      };
    }
    return null;
  }, [notifications, dismissedAlert, todayRecord, forecast1, forecast2, sim1, sim2, t.daily_limit_reached]);

  // App Usage data
  const todayApps = useMemo(() => generateAppUsageData('today'), []);
  const monthApps = useMemo(() => generateAppUsageData('month'), []);

  // Handlers
  const handleLanguageChange = (newLang: LanguageCode) => {
    setLang(newLang);
    DataMeterStorage.saveLanguage(newLang);
  };

  const handleThemeChange = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    DataMeterStorage.saveTheme(newTheme);
  };

  const handleUpdateSim1 = (updated: SimSettings) => {
    setSim1(updated);
    DataMeterStorage.saveSimSettings(updated);
    showToast(`${updated.name} settings updated.`);
  };

  const handleUpdateSim2 = (updated: SimSettings) => {
    setSim2(updated);
    DataMeterStorage.saveSimSettings(updated);
    showToast(`${updated.name} settings updated.`);
  };

  const handleUpdateWifi = (updated: WifiSettings) => {
    setWifi(updated);
    DataMeterStorage.saveWifiSettings(updated);
    showToast('Wi-Fi settings updated.');
  };

  const handleUpdateNotifications = (updated: NotificationSettings) => {
    setNotifications(updated);
    DataMeterStorage.saveNotifications(updated);
    showToast('Alert preferences saved.');
  };

  const handleTogglePermission = (granted: boolean) => {
    setHasUsagePermission(granted);
    DataMeterStorage.saveUsagePermission(granted);
    showToast(granted ? 'PACKAGE_USAGE_STATS permission granted.' : 'Usage permission revoked.');
  };

  // Sync action (re-query NetworkStatsManager)
  const handleSyncNow = () => {
    const updatedRecords = records.map(r => {
      if (r.date === todayStr) {
        // Increment usage slightly to simulate real continuous tracking
        const incMob = Math.floor(1024 * 1024 * 8); // 8 MB
        const incWifi = Math.floor(1024 * 1024 * 24); // 24 MB
        return {
          ...r,
          sim1Bytes: r.sim1Bytes + Math.round(incMob * 0.6),
          sim2Bytes: r.sim2Bytes + Math.round(incMob * 0.4),
          mobileAggregateBytes: r.mobileAggregateBytes + incMob,
          wifiBytes: r.wifiBytes + incWifi,
          uploadBytes: r.uploadBytes + Math.round((incMob + incWifi) * 0.12),
          downloadBytes: r.downloadBytes + Math.round((incMob + incWifi) * 0.88),
          lastSyncedAt: Date.now()
        };
      }
      return r;
    });

    setRecords(updatedRecords);
    DataMeterStorage.saveRecords(updatedRecords);
    setLastSyncedAt(Date.now());
    showToast('Network stats synchronized with Android system.');
  };

  // Save manual entry or correction
  const handleSaveManualRecord = (record: DailyUsageRecord) => {
    const filtered = records.filter(r => r.date !== record.date);
    const updated = [...filtered, record].sort((a, b) => a.date.localeCompare(b.date));
    setRecords(updated);
    DataMeterStorage.saveRecords(updated);
    setManualEntryTarget(null);
    showToast(record.isCorrection ? 'Usage correction saved.' : 'Manual usage record added.');
  };

  // Demo mode
  const hasDemoData = useMemo(() => records.some(r => r.dataSource === 'demo'), [records]);

  const handleGenerateDemo = () => {
    const demo = generateDemoRecords();
    const merged = [...records.filter(r => r.dataSource !== 'demo'), ...demo].sort((a, b) => a.date.localeCompare(b.date));
    setRecords(merged);
    DataMeterStorage.saveRecords(merged);
    showToast('30 days of realistic sample records generated.');
  };

  const handleClearDemo = () => {
    const nonDemo = records.filter(r => r.dataSource !== 'demo');
    setRecords(nonDemo);
    DataMeterStorage.saveRecords(nonDemo);
    showToast('All demo records removed.');
  };

  const handlePurgeOldHistory = () => {
    const cleaned = purgeRecordsOlderThan90Days(records);
    setRecords(cleaned);
    DataMeterStorage.saveRecords(cleaned);
    showToast('Records older than 90 days pruned from Room DB.');
  };

  const handleExportCSV = () => {
    DataMeterStorage.exportCSV(records);
    showToast(t.success_export_csv);
  };

  const handleExportJSON = () => {
    DataMeterStorage.exportJSON(records, sim1, sim2);
    showToast(t.success_export_json);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <AndroidFrame
      lang={lang}
      activeTab={activeTab}
      onTabChange={tab => {
        setActiveTab(tab);
        setIsAppUsageOpen(false);
      }}
      alertBanner={alertBanner}
      onDismissAlert={() => setDismissedAlert(true)}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-xl border border-slate-700/60 backdrop-blur-md animate-in fade-in slide-in-from-top-2">
          {toastMessage}
        </div>
      )}

      {/* Screen Routing */}
      {isAppUsageOpen ? (
        <AppUsageScreen
          lang={lang}
          todayApps={todayApps}
          monthApps={monthApps}
          onBack={() => setIsAppUsageOpen(false)}
        />
      ) : activeTab === 'dashboard' ? (
        <DashboardScreen
          lang={lang}
          sim1={sim1}
          sim2={sim2}
          wifi={wifi}
          todayRecord={todayRecord}
          monthRecords={records}
          allRecords={records}
          forecast1={forecast1}
          forecast2={forecast2}
          lastSyncedAt={lastSyncedAt}
          onSync={handleSyncNow}
          onOpenAppUsage={() => setIsAppUsageOpen(true)}
          onOpenManualEntry={() => setManualEntryTarget('new')}
        />
      ) : activeTab === 'history' ? (
        <HistoryScreen
          lang={lang}
          records={records}
          onExportCSV={handleExportCSV}
          onExportJSON={handleExportJSON}
          onAddManualEntry={() => setManualEntryTarget('new')}
          onEditRecord={r => setManualEntryTarget(r)}
        />
      ) : activeTab === 'analytics' ? (
        <AnalyticsScreen
          lang={lang}
          records={records}
          forecast1={forecast1}
          forecast2={forecast2}
          sim1={sim1}
          sim2={sim2}
          wifi={wifi}
        />
      ) : (
        <SettingsScreen
          lang={lang}
          onLanguageChange={handleLanguageChange}
          theme={theme}
          onThemeChange={handleThemeChange}
          sim1={sim1}
          onUpdateSim1={handleUpdateSim1}
          sim2={sim2}
          onUpdateSim2={handleUpdateSim2}
          wifi={wifi}
          onUpdateWifi={handleUpdateWifi}
          notifications={notifications}
          onUpdateNotifications={handleUpdateNotifications}
          hasDemoData={hasDemoData}
          onGenerateDemo={handleGenerateDemo}
          onClearDemo={handleClearDemo}
          onPurgeOldHistory={handlePurgeOldHistory}
          hasUsagePermission={hasUsagePermission}
          onOpenPermissionModal={() => setIsPermissionModalOpen(true)}
          onRefreshNow={handleSyncNow}
        />
      )}

      {/* Manual Entry / Correction Modal */}
      {manualEntryTarget && (
        <ManualEntryModal
          lang={lang}
          initialRecord={manualEntryTarget === 'new' ? null : manualEntryTarget}
          onSave={handleSaveManualRecord}
          onClose={() => setManualEntryTarget(null)}
        />
      )}

      {/* Permission Modal */}
      {isPermissionModalOpen && (
        <PermissionModal
          lang={lang}
          hasUsagePermission={hasUsagePermission}
          onTogglePermission={handleTogglePermission}
          onClose={() => setIsPermissionModalOpen(false)}
        />
      )}
    </AndroidFrame>
  );
}
