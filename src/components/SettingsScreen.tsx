import React, { useState } from 'react';
import { 
  SimSettings, 
  WifiSettings, 
  NotificationSettings, 
  LanguageCode, 
  ThemeMode 
} from '../types/dataMeter';
import { translations } from '../utils/localization';
import { gbToBytes, mbToBytes } from '../utils/formatters';
import { 
  Languages, 
  SunMoon, 
  Smartphone, 
  Wifi, 
  BellRing, 
  Database, 
  Sparkles, 
  ShieldCheck, 
  Trash2, 
  RefreshCw, 
  ExternalLink,
  Download
} from 'lucide-react';

interface SettingsScreenProps {
  lang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  sim1: SimSettings;
  onUpdateSim1: (settings: SimSettings) => void;
  sim2: SimSettings;
  onUpdateSim2: (settings: SimSettings) => void;
  wifi: WifiSettings;
  onUpdateWifi: (settings: WifiSettings) => void;
  notifications: NotificationSettings;
  onUpdateNotifications: (settings: NotificationSettings) => void;
  hasDemoData: boolean;
  onGenerateDemo: () => void;
  onClearDemo: () => void;
  onPurgeOldHistory: () => void;
  hasUsagePermission: boolean;
  onOpenPermissionModal: () => void;
  onRefreshNow: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  lang,
  onLanguageChange,
  theme,
  onThemeChange,
  sim1,
  onUpdateSim1,
  sim2,
  onUpdateSim2,
  wifi,
  onUpdateWifi,
  notifications,
  onUpdateNotifications,
  hasDemoData,
  onGenerateDemo,
  onClearDemo,
  onPurgeOldHistory,
  hasUsagePermission,
  onOpenPermissionModal,
  onRefreshNow
}) => {
  const t = translations[lang];

  // Local state for SIM 1 form
  const [sim1Name, setSim1Name] = useState(sim1.name);
  const [sim1Carrier, setSim1Carrier] = useState(sim1.carrierName);
  const [sim1LimitGb, setSim1LimitGb] = useState((sim1.monthlyLimitBytes / (1024 * 1024 * 1024)).toString());
  const [sim1Expiry, setSim1Expiry] = useState(sim1.packExpiryDate);
  const [sim1DailyEnabled, setSim1DailyEnabled] = useState(sim1.dailyLimitEnabled ?? true);
  const [sim1DailyMb, setSim1DailyMb] = useState(Math.round((sim1.dailyLimitBytes || mbToBytes(1024)) / (1024 * 1024)).toString());

  // Local state for SIM 2 form
  const [sim2Name, setSim2Name] = useState(sim2.name);
  const [sim2Carrier, setSim2Carrier] = useState(sim2.carrierName);
  const [sim2LimitGb, setSim2LimitGb] = useState((sim2.monthlyLimitBytes / (1024 * 1024 * 1024)).toString());
  const [sim2Expiry, setSim2Expiry] = useState(sim2.packExpiryDate);
  const [sim2DailyEnabled, setSim2DailyEnabled] = useState(sim2.dailyLimitEnabled ?? true);
  const [sim2DailyMb, setSim2DailyMb] = useState(Math.round((sim2.dailyLimitBytes || mbToBytes(500)) / (1024 * 1024)).toString());

  // Wi-Fi form
  const [wifiLimitGb, setWifiLimitGb] = useState((wifi.monthlyLimitBytes / (1024 * 1024 * 1024)).toString());

  const handleSaveSim1 = () => {
    const limit = gbToBytes(parseFloat(sim1LimitGb) || 20);
    const dailyLimit = mbToBytes(Math.max(10, parseFloat(sim1DailyMb) || 1024));
    onUpdateSim1({
      ...sim1,
      name: sim1Name,
      carrierName: sim1Carrier,
      monthlyLimitBytes: limit,
      dailyLimitEnabled: sim1DailyEnabled,
      dailyLimitBytes: dailyLimit,
      packExpiryDate: sim1Expiry
    });
  };

  const handleSaveSim2 = () => {
    const limit = gbToBytes(parseFloat(sim2LimitGb) || 15);
    const dailyLimit = mbToBytes(Math.max(10, parseFloat(sim2DailyMb) || 500));
    onUpdateSim2({
      ...sim2,
      name: sim2Name,
      carrierName: sim2Carrier,
      monthlyLimitBytes: limit,
      dailyLimitEnabled: sim2DailyEnabled,
      dailyLimitBytes: dailyLimit,
      packExpiryDate: sim2Expiry
    });
  };

  const handleSaveWifi = () => {
    const limit = gbToBytes(parseFloat(wifiLimitGb) || 100);
    onUpdateWifi({
      ...wifi,
      monthlyLimitBytes: limit
    });
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Banner with Refresh Now */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.settings_title}</h2>
          <p className="text-xs text-slate-400">AI Smart Data Meter v2.4 (Android API 26-36)</p>
        </div>

        <button
          onClick={onRefreshNow}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-semibold shadow-xs transition active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.sync_now}</span>
        </button>
      </div>

      {/* Language & Theme Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-4">
        {/* Language switcher */}
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Languages className="w-4 h-4 text-indigo-500" />
            <span>{t.language_label}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onLanguageChange('en')}
              className={`py-2.5 rounded-2xl text-xs font-semibold transition border ${
                lang === 'en' 
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                  : 'bg-slate-50 dark:bg-slate-800/60 border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              English (US)
            </button>
            <button
              onClick={() => onLanguageChange('bn')}
              className={`py-2.5 rounded-2xl text-xs font-semibold transition border ${
                lang === 'bn' 
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                  : 'bg-slate-50 dark:bg-slate-800/60 border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              বাংলা (Bengali)
            </button>
          </div>
        </div>

        {/* Theme mode */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <SunMoon className="w-4 h-4 text-indigo-500" />
            <span>{t.theme_label}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['system', 'light', 'dark'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => onThemeChange(mode)}
                className={`py-2 rounded-2xl text-xs font-semibold capitalize transition border ${
                  theme === mode 
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50 dark:bg-slate-800/60 border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                {mode === 'system' ? t.theme_system : mode === 'light' ? t.theme_light : t.theme_dark}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SIM 1 Configuration Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-blue-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.sim1_config}</h3>
          </div>
          <span className="w-3 h-3 rounded-full bg-blue-500"></span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">Display Name</label>
            <input
              type="text"
              value={sim1Name}
              onChange={e => setSim1Name(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.carrier_label}</label>
            <input
              type="text"
              value={sim1Carrier}
              onChange={e => setSim1Carrier(e.target.value)}
              placeholder="e.g. Grameenphone, Airtel"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.monthly_limit_label}</label>
            <input
              type="number"
              value={sim1LimitGb}
              onChange={e => setSim1LimitGb(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.pack_expiry_label}</label>
            <input
              type="date"
              value={sim1Expiry}
              onChange={e => setSim1Expiry(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        {/* SIM 1 Individual Daily Limit */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{t.enable_daily_limit}</span>
            <input
              type="checkbox"
              checked={sim1DailyEnabled}
              onChange={e => setSim1DailyEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
            />
          </label>
          {sim1DailyEnabled && (
            <div>
              <label className="text-slate-500 text-[11px] mb-1 block">{t.daily_limit_label}</label>
              <input
                type="number"
                min={10}
                value={sim1DailyMb}
                onChange={e => setSim1DailyMb(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleSaveSim1}
          className="w-full py-2 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-600 dark:text-blue-400 font-semibold rounded-2xl text-xs transition"
        >
          {t.save} {t.sim1_title}
        </button>
      </div>

      {/* SIM 2 Configuration Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-orange-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.sim2_config}</h3>
          </div>
          <span className="w-3 h-3 rounded-full bg-orange-500"></span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">Display Name</label>
            <input
              type="text"
              value={sim2Name}
              onChange={e => setSim2Name(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.carrier_label}</label>
            <input
              type="text"
              value={sim2Carrier}
              onChange={e => setSim2Carrier(e.target.value)}
              placeholder="e.g. Banglalink, Robi"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.monthly_limit_label}</label>
            <input
              type="number"
              value={sim2LimitGb}
              onChange={e => setSim2LimitGb(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-slate-500 text-[11px] mb-1 block">{t.pack_expiry_label}</label>
            <input
              type="date"
              value={sim2Expiry}
              onChange={e => setSim2Expiry(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        {/* SIM 2 Individual Daily Limit */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span className="font-semibold text-slate-700 dark:text-slate-300">{t.enable_daily_limit}</span>
            <input
              type="checkbox"
              checked={sim2DailyEnabled}
              onChange={e => setSim2DailyEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500"
            />
          </label>
          {sim2DailyEnabled && (
            <div>
              <label className="text-slate-500 text-[11px] mb-1 block">{t.daily_limit_label}</label>
              <input
                type="number"
                min={10}
                value={sim2DailyMb}
                onChange={e => setSim2DailyMb(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleSaveSim2}
          className="w-full py-2 bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 text-orange-600 dark:text-orange-400 font-semibold rounded-2xl text-xs transition"
        >
          {t.save} {t.sim2_title}
        </button>
      </div>

      {/* Wi-Fi & Notification Alerts */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-4">
        {/* Wi-Fi Cap */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Wifi className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.wifi_title} Limit</h3>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={wifiLimitGb}
              onChange={e => setWifiLimitGb(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
              placeholder="e.g. 100 GB"
            />
            <button
              onClick={handleSaveWifi}
              className="px-4 py-2 bg-emerald-600 text-white rounded-2xl text-xs font-semibold hover:bg-emerald-700"
            >
              {t.save}
            </button>
          </div>
        </div>

        {/* Alert Thresholds */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <BellRing className="w-4 h-4 text-amber-500" />
            <span>{t.alert_preferences}</span>
          </div>

          {[
            { key: 'alert50' as const, label: t.alert_50 },
            { key: 'alert80' as const, label: t.alert_80 },
            { key: 'alert100' as const, label: t.alert_100 }
          ].map(item => (
            <label key={item.key} className="flex items-center justify-between p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs cursor-pointer">
              <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
              <input
                type="checkbox"
                checked={notifications[item.key]}
                onChange={e => onUpdateNotifications({ ...notifications, [item.key]: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </label>
          ))}

          <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
            {t.daily_limit_platform_note}
          </p>
        </div>
      </div>

      {/* 90-Day Retention & Demo Mode Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-4">
        {/* Retention */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Database className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.data_retention_label}</h3>
          </div>
          <p className="text-xs text-slate-400 mb-2 leading-relaxed">{t.retention_desc}</p>
          <button
            onClick={onPurgeOldHistory}
            className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl text-xs transition flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-500" />
            <span>{t.clean_history_btn}</span>
          </button>
        </div>

        {/* Demo Mode */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-purple-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.demo_mode_title}</h3>
          </div>
          <p className="text-xs text-slate-400 mb-2.5 leading-relaxed">{t.demo_mode_desc}</p>
          
          <div className="flex gap-2">
            <button
              onClick={onGenerateDemo}
              className="flex-1 py-2 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-semibold rounded-2xl text-xs transition"
            >
              {t.enable_demo_btn}
            </button>
            {hasDemoData && (
              <button
                onClick={onClearDemo}
                className="py-2 px-3 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 text-red-600 dark:text-red-400 font-semibold rounded-2xl text-xs transition"
              >
                {t.clear_demo_btn}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Permissions & Native Kotlin Project Inspector Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.permissions_title}</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
            {hasUsagePermission ? t.granted : t.not_granted}
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">{t.privacy_notice}</p>

        <button
          onClick={onOpenPermissionModal}
          className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl text-xs transition flex items-center justify-center gap-1.5"
        >
          <span>{t.open_usage_settings}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <a
            href="/ai-smart-data-meter-android.zip"
            download="ai-smart-data-meter-android.zip"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>{t.download_android_project}</span>
          </a>
          <p className="text-[11px] text-slate-400 leading-relaxed text-center">
            {t.download_android_desc}
          </p>
        </div>
      </div>
    </div>
  );
};
