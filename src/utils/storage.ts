import { DailyUsageRecord, AppUsageRecord, SimSettings, WifiSettings, NotificationSettings } from '../types/dataMeter';
import { gbToBytes, mbToBytes } from './formatters';

const STORAGE_KEYS = {
  DAILY_RECORDS: 'ai_data_meter_records_v1',
  SIM1_SETTINGS: 'ai_data_meter_sim1_v1',
  SIM2_SETTINGS: 'ai_data_meter_sim2_v1',
  WIFI_SETTINGS: 'ai_data_meter_wifi_v1',
  NOTIFICATION_SETTINGS: 'ai_data_meter_notifications_v1',
  LANGUAGE: 'ai_data_meter_lang_v1',
  THEME: 'ai_data_meter_theme_v1',
  LAST_SYNC: 'ai_data_meter_last_sync_v1',
  USAGE_PERMISSION: 'ai_data_meter_usage_permission_v1'
};

export const DEFAULT_SIM1: SimSettings = {
  simId: 'sim1',
  name: 'SIM 1 (GP 4G)',
  carrierName: 'Grameenphone',
  color: '#3B82F6', // Blue
  monthlyLimitBytes: gbToBytes(25), // 25 GB
  dailyLimitEnabled: true,
  dailyLimitBytes: mbToBytes(1024), // 1 GB daily guard
  billingCycleDay: 1,
  packExpiryDate: '2026-11-28',
  enabled: true,
  isSimSpecificAvailable: true
};

export const DEFAULT_SIM2: SimSettings = {
  simId: 'sim2',
  name: 'SIM 2 (BL 4G)',
  carrierName: 'Banglalink',
  color: '#F97316', // Orange
  monthlyLimitBytes: gbToBytes(15), // 15 GB
  dailyLimitEnabled: true,
  dailyLimitBytes: mbToBytes(500), // 500 MB daily guard
  billingCycleDay: 1,
  packExpiryDate: '2026-11-20',
  enabled: true,
  isSimSpecificAvailable: true
};

export const DEFAULT_WIFI: WifiSettings = {
  monthlyLimitBytes: gbToBytes(100), // 100 GB
  billingCycleDay: 1,
  enabled: true
};

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  enabled: true,
  alert50: true,
  alert80: true,
  alert100: true,
  soundEnabled: true
};

/**
 * 90-day retention enforcement
 */
export function purgeRecordsOlderThan90Days(records: DailyUsageRecord[]): DailyUsageRecord[] {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const cutoffStr = ninetyDaysAgo.toISOString().split('T')[0];

  return records.filter(r => r.date >= cutoffStr);
}

/**
 * Seed realistic historical records for the last 30 days
 */
export function generateInitialRecords(): DailyUsageRecord[] {
  const records: DailyUsageRecord[] = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Seed realistic usage: 400MB - 1.2GB mobile, 800MB - 3.5GB wifi
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const mobileMb = isWeekend ? Math.floor(700 + Math.random() * 600) : Math.floor(350 + Math.random() * 450);
    const wifiMb = isWeekend ? Math.floor(1800 + Math.random() * 1500) : Math.floor(900 + Math.random() * 1100);

    const sim1Mb = Math.round(mobileMb * (0.55 + Math.random() * 0.1));
    const sim2Mb = Math.max(0, mobileMb - sim1Mb);

    const uploadMb = Math.round((mobileMb + wifiMb) * 0.15);
    const downloadMb = (mobileMb + wifiMb) - uploadMb;

    records.push({
      id: `record_${dateStr}`,
      date: dateStr,
      timestamp: d.getTime(),
      sim1Bytes: mbToBytes(sim1Mb),
      sim2Bytes: mbToBytes(sim2Mb),
      mobileAggregateBytes: mbToBytes(mobileMb),
      wifiBytes: mbToBytes(wifiMb),
      uploadBytes: mbToBytes(uploadMb),
      downloadBytes: mbToBytes(downloadMb),
      dataSource: 'system',
      lastSyncedAt: Date.now() - (i * 86400000)
    });
  }

  return records;
}

/**
 * Generate 30 days of distinct Demo records
 */
export function generateDemoRecords(): DailyUsageRecord[] {
  const records: DailyUsageRecord[] = [];
  const now = new Date();

  for (let i = 25; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const mobileMb = Math.floor(500 + Math.random() * 800);
    const wifiMb = Math.floor(1200 + Math.random() * 2000);
    const sim1Mb = Math.round(mobileMb * 0.6);
    const sim2Mb = Math.round(mobileMb * 0.4);

    records.push({
      id: `demo_${dateStr}`,
      date: dateStr,
      timestamp: d.getTime(),
      sim1Bytes: mbToBytes(sim1Mb),
      sim2Bytes: mbToBytes(sim2Mb),
      mobileAggregateBytes: mbToBytes(mobileMb),
      wifiBytes: mbToBytes(wifiMb),
      uploadBytes: mbToBytes(Math.round((mobileMb + wifiMb) * 0.12)),
      downloadBytes: mbToBytes(Math.round((mobileMb + wifiMb) * 0.88)),
      dataSource: 'demo',
      notes: 'Generated Sample Dataset',
      lastSyncedAt: Date.now()
    });
  }

  return records;
}

/**
 * Simulated App-wise usage based on Android NetworkStatsManager UID queries
 */
export function generateAppUsageData(timeFilter: 'today' | 'month'): AppUsageRecord[] {
  const multiplier = timeFilter === 'month' ? 18.5 : 1.0;

  const apps = [
    { name: 'YouTube', pkg: 'com.google.android.youtube', category: 'video' as const, baseMobileMb: 240, baseWifiMb: 1150 },
    { name: 'Facebook', pkg: 'com.facebook.katana', category: 'social' as const, baseMobileMb: 190, baseWifiMb: 620 },
    { name: 'WhatsApp Messenger', pkg: 'com.whatsapp', category: 'social' as const, baseMobileMb: 95, baseWifiMb: 380 },
    { name: 'Google Chrome', pkg: 'com.android.chrome', category: 'browsing' as const, baseMobileMb: 110, baseWifiMb: 490 },
    { name: 'TikTok', pkg: 'com.zhiliaoapp.musically', category: 'video' as const, baseMobileMb: 210, baseWifiMb: 920 },
    { name: 'Instagram', pkg: 'com.instagram.android', category: 'social' as const, baseMobileMb: 140, baseWifiMb: 580 },
    { name: 'Netflix', pkg: 'com.netflix.mediaclient', category: 'video' as const, baseMobileMb: 60, baseWifiMb: 1450 },
    { name: 'Telegram', pkg: 'org.telegram.messenger', category: 'social' as const, baseMobileMb: 85, baseWifiMb: 270 },
    { name: 'Spotify Music', pkg: 'com.spotify.music', category: 'productivity' as const, baseMobileMb: 50, baseWifiMb: 310 },
    { name: 'Google Play Store', pkg: 'com.android.vending', category: 'system' as const, baseMobileMb: 30, baseWifiMb: 680 },
    { name: 'Gmail', pkg: 'com.google.android.gm', category: 'productivity' as const, baseMobileMb: 22, baseWifiMb: 85 },
    { name: 'Google Maps', pkg: 'com.google.android.apps.maps', category: 'browsing' as const, baseMobileMb: 45, baseWifiMb: 60 },
    { name: 'PUBG Mobile', pkg: 'com.tencent.ig', category: 'gaming' as const, baseMobileMb: 75, baseWifiMb: 830 },
    { name: 'Android OS System', pkg: 'android.system.uid', category: 'system' as const, baseMobileMb: 28, baseWifiMb: 140 }
  ];

  let grandTotal = 0;
  const rawList = apps.map(app => {
    const mob = mbToBytes(Math.round(app.baseMobileMb * multiplier));
    const wifi = mbToBytes(Math.round(app.baseWifiMb * multiplier));
    const up = Math.round((mob + wifi) * 0.14);
    const down = (mob + wifi) - up;
    const total = mob + wifi;
    grandTotal += total;

    return {
      id: app.pkg,
      packageName: app.pkg,
      appName: app.name,
      appCategory: app.category,
      mobileBytes: mob,
      wifiBytes: wifi,
      uploadBytes: up,
      downloadBytes: down,
      totalBytes: total,
      percentOfTotal: 0
    };
  });

  return rawList.map(item => ({
    ...item,
    percentOfTotal: grandTotal > 0 ? Math.round((item.totalBytes / grandTotal) * 100) : 0
  })).sort((a, b) => b.totalBytes - a.totalBytes);
}

// Storage helpers
export const DataMeterStorage = {
  loadRecords(): DailyUsageRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DAILY_RECORDS);
      if (data) {
        const parsed: DailyUsageRecord[] = JSON.parse(data);
        return purgeRecordsOlderThan90Days(parsed);
      }
    } catch {
      // fallback
    }
    const initial = generateInitialRecords();
    this.saveRecords(initial);
    return initial;
  },

  saveRecords(records: DailyUsageRecord[]) {
    try {
      const cleaned = purgeRecordsOlderThan90Days(records);
      localStorage.setItem(STORAGE_KEYS.DAILY_RECORDS, JSON.stringify(cleaned));
    } catch {
      // storage quota
    }
  },

  loadSimSettings(simId: 'sim1' | 'sim2'): SimSettings {
    const defaults = simId === 'sim1' ? DEFAULT_SIM1 : DEFAULT_SIM2;
    try {
      const key = simId === 'sim1' ? STORAGE_KEYS.SIM1_SETTINGS : STORAGE_KEYS.SIM2_SETTINGS;
      const data = localStorage.getItem(key);
      if (data) {
        const parsed: SimSettings = JSON.parse(data);
        if (simId === 'sim2' && parsed.name === 'SIM 2 (Robi 4G)' && parsed.carrierName === 'Robi Axiata') {
          this.saveSimSettings(DEFAULT_SIM2);
          return DEFAULT_SIM2;
        }
        return {
          ...defaults,
          ...parsed,
          dailyLimitEnabled: parsed.dailyLimitEnabled ?? defaults.dailyLimitEnabled,
          dailyLimitBytes: parsed.dailyLimitBytes ?? defaults.dailyLimitBytes
        };
      }
    } catch {
      // fallback
    }
    return defaults;
  },

  saveSimSettings(settings: SimSettings) {
    const key = settings.simId === 'sim1' ? STORAGE_KEYS.SIM1_SETTINGS : STORAGE_KEYS.SIM2_SETTINGS;
    localStorage.setItem(key, JSON.stringify(settings));
  },

  loadWifiSettings(): WifiSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WIFI_SETTINGS);
      if (data) return JSON.parse(data);
    } catch {
      // fallback
    }
    return DEFAULT_WIFI;
  },

  saveWifiSettings(settings: WifiSettings) {
    localStorage.setItem(STORAGE_KEYS.WIFI_SETTINGS, JSON.stringify(settings));
  },

  loadNotifications(): NotificationSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATION_SETTINGS);
      if (data) return JSON.parse(data);
    } catch {
      // fallback
    }
    return DEFAULT_NOTIFICATIONS;
  },

  saveNotifications(settings: NotificationSettings) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATION_SETTINGS, JSON.stringify(settings));
  },

  loadLanguage(): 'en' | 'bn' {
    const lang = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return lang === 'bn' ? 'bn' : 'en';
  },

  saveLanguage(lang: 'en' | 'bn') {
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  },

  loadTheme(): 'system' | 'light' | 'dark' {
    const theme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (theme === 'light' || theme === 'dark') return theme;
    return 'system';
  },

  saveTheme(theme: 'system' | 'light' | 'dark') {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  loadUsagePermission(): boolean {
    return localStorage.getItem(STORAGE_KEYS.USAGE_PERMISSION) === 'true';
  },

  saveUsagePermission(granted: boolean) {
    localStorage.setItem(STORAGE_KEYS.USAGE_PERMISSION, granted ? 'true' : 'false');
  },

  exportCSV(records: DailyUsageRecord[]): string {
    const headers = [
      'Date',
      'SIM 1 Usage (Bytes)',
      'SIM 2 Usage (Bytes)',
      'Combined Mobile Usage (Bytes)',
      'Wi-Fi Usage (Bytes)',
      'Upload Usage (Bytes)',
      'Download Usage (Bytes)',
      'Data Source',
      'Is Correction',
      'Last Synced Timestamp'
    ];

    const rows = records.map(r => [
      r.date,
      r.sim1Bytes,
      r.sim2Bytes,
      r.mobileAggregateBytes,
      r.wifiBytes,
      r.uploadBytes,
      r.downloadBytes,
      r.dataSource,
      r.isCorrection ? 'Yes' : 'No',
      new Date(r.lastSyncedAt).toISOString()
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ai_smart_data_meter_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return 'success';
  },

  exportJSON(records: DailyUsageRecord[], sim1: SimSettings, sim2: SimSettings): string {
    const exportData = {
      application: 'AI Smart Data Meter',
      exportTimestamp: new Date().toISOString(),
      metadata: {
        retentionPolicyDays: 90,
        sim1Carrier: sim1.carrierName,
        sim2Carrier: sim2.carrierName,
        totalRecords: records.length
      },
      records
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ai_smart_data_meter_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return 'success';
  }
};
