import React from 'react';
import { 
  SimSettings, 
  WifiSettings, 
  DailyUsageRecord, 
  ForecastMetrics, 
  LanguageCode 
} from '../types/dataMeter';
import { translations } from '../utils/localization';
import { formatBytes, formatBytesGb, formatTimeAgo } from '../utils/formatters';
import { 
  Signal, 
  Wifi, 
  Sparkles, 
  RefreshCw, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  ShieldCheck, 
  Sliders, 
  Layers, 
  Clock
} from 'lucide-react';

interface DashboardScreenProps {
  lang: LanguageCode;
  sim1: SimSettings;
  sim2: SimSettings;
  wifi: WifiSettings;
  todayRecord: DailyUsageRecord;
  monthRecords: DailyUsageRecord[];
  allRecords: DailyUsageRecord[];
  forecast1: ForecastMetrics;
  forecast2: ForecastMetrics;
  lastSyncedAt: number;
  onSync: () => void;
  onOpenAppUsage: () => void;
  onOpenManualEntry: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  lang,
  sim1,
  sim2,
  wifi,
  todayRecord,
  monthRecords,
  allRecords,
  forecast1,
  forecast2,
  lastSyncedAt,
  onSync,
  onOpenAppUsage,
  onOpenManualEntry
}) => {
  const t = translations[lang];

  // Calculate monthly aggregates
  const monthlyMobileBytes = monthRecords.reduce((acc, r) => acc + r.mobileAggregateBytes, 0);
  const monthlyWifiBytes = monthRecords.reduce((acc, r) => acc + r.wifiBytes, 0);
  const monthlyTotalBytes = monthlyMobileBytes + monthlyWifiBytes;

  const todayTotalBytes = todayRecord.mobileAggregateBytes + todayRecord.wifiBytes;
  const daysInMonthCount = Math.max(1, monthRecords.length);
  const dailyAverageBytes = monthlyTotalBytes / daysInMonthCount;

  // Peak usage day in month
  let peakRecord = monthRecords[0];
  monthRecords.forEach(r => {
    if (!peakRecord || (r.mobileAggregateBytes + r.wifiBytes) > (peakRecord.mobileAggregateBytes + peakRecord.wifiBytes)) {
      peakRecord = r;
    }
  });

  // SIM 1 Usage
  const sim1MonthUsed = forecast1.currentMonthlyBytes;
  const sim1Remaining = forecast1.remainingAllowanceBytes;
  const sim1Pct = Math.min(100, Math.round((sim1MonthUsed / sim1.monthlyLimitBytes) * 100));
  const sim1DailyLimit = Math.max(1, sim1.dailyLimitBytes || 1024 * 1024 * 1024);
  const sim1DailyRawPct = Math.round((todayRecord.sim1Bytes / sim1DailyLimit) * 100);
  const sim1DailyPct = Math.min(100, sim1DailyRawPct);

  // SIM 2 Usage
  const sim2MonthUsed = forecast2.currentMonthlyBytes;
  const sim2Remaining = forecast2.remainingAllowanceBytes;
  const sim2Pct = Math.min(100, Math.round((sim2MonthUsed / sim2.monthlyLimitBytes) * 100));
  const sim2DailyLimit = Math.max(1, sim2.dailyLimitBytes || 1024 * 1024 * 500);
  const sim2DailyRawPct = Math.round((todayRecord.sim2Bytes / sim2DailyLimit) * 100);
  const sim2DailyPct = Math.min(100, sim2DailyRawPct);

  // Wi-Fi Monthly
  const wifiLimit = wifi.monthlyLimitBytes;
  const wifiPct = Math.min(100, Math.round((monthlyWifiBytes / wifiLimit) * 100));

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header Status Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{t.verified_badge}</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Clock className="w-3 h-3" />
              <span>{t.last_synced}: {formatTimeAgo(lastSyncedAt, lang)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onSync}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-medium hover:bg-indigo-100 transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.sync_now}</span>
          </button>
        </div>
      </div>

      {/* Aggregate Statistics Header Card */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 rounded-3xl p-5 text-white shadow-xl shadow-indigo-600/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-indigo-200 font-medium">{t.total_today}</span>
            <div className="text-3xl font-extrabold tracking-tight mt-0.5">
              {formatBytes(todayTotalBytes).full}
            </div>
          </div>

          <button
            onClick={onOpenAppUsage}
            className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-white transition active:scale-95"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t.app_usage}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
          <div>
            <div className="text-[11px] text-indigo-200">{t.month_total}</div>
            <div className="text-sm font-bold mt-0.5">{formatBytes(monthlyTotalBytes).full}</div>
          </div>
          <div>
            <div className="text-[11px] text-indigo-200">{t.daily_average}</div>
            <div className="text-sm font-bold mt-0.5">{formatBytes(dailyAverageBytes).full}</div>
          </div>
          <div>
            <div className="text-[11px] text-indigo-200">{t.peak_usage_day}</div>
            <div className="text-sm font-bold mt-0.5">
              {peakRecord ? formatBytes(peakRecord.mobileAggregateBytes + peakRecord.wifiBytes).full : '0 MB'}
            </div>
          </div>
        </div>
      </div>

      {/* SIM 1 Card (Blue Accent) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
        <div className="flex items-center justify-between mb-3 pl-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Signal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{sim1.name}</h3>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold">
                  {sim1.carrierName}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" />
                <span>{t.pack_expiry}: {sim1.packExpiryDate}</span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{sim1Pct}%</span>
            <div className="text-[11px] text-slate-400">{t.usage_percentage}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pl-2 mb-3">
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                sim1Pct >= 90 ? 'bg-red-500' : sim1Pct >= 75 ? 'bg-amber-500' : 'bg-blue-500'
              }`}
              style={{ width: `${sim1Pct}%` }}
            ></div>
          </div>
        </div>

        {/* Usage Stats Row */}
        <div className="grid grid-cols-2 gap-3 pl-2 pt-1 text-xs">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <div className="text-slate-400 text-[11px]">{t.today_consumption}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
              {formatBytes(todayRecord.sim1Bytes).full}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Monthly: {formatBytes(sim1MonthUsed).full} / {formatBytesGb(sim1.monthlyLimitBytes)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <div className="text-slate-400 text-[11px]">{t.remaining_data}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
              {formatBytes(sim1Remaining).full}
            </div>
            <div className="text-[10px] text-blue-600 dark:text-blue-400 font-medium mt-1">
              {t.recommended_budget}: {formatBytes(forecast1.recommendedDailyBudgetBytes).full}/day
            </div>
          </div>
        </div>

        {/* SIM 1 Daily Limit Guard */}
        {sim1.dailyLimitEnabled && (
          <div className="pl-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{t.enable_daily_limit}</span>
                {sim1DailyRawPct >= 100 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold">
                    {t.daily_limit_reached}
                  </span>
                )}
              </div>
              <span className={`font-semibold ${
                sim1DailyRawPct >= 100
                  ? 'text-red-600 dark:text-red-400'
                  : sim1DailyRawPct >= 80
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}>
                {formatBytes(todayRecord.sim1Bytes).full} / {formatBytes(sim1DailyLimit).full} ({sim1DailyRawPct}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  sim1DailyRawPct >= 100 ? 'bg-red-500' : sim1DailyRawPct >= 80 ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                style={{ width: `${sim1DailyPct}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* SIM 2 Card (Orange Accent) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-orange-500"></div>
        <div className="flex items-center justify-between mb-3 pl-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-50 dark:bg-orange-950/60 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <Signal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{sim2.name}</h3>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 font-semibold">
                  {sim2.carrierName}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" />
                <span>{t.pack_expiry}: {sim2.packExpiryDate}</span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{sim2Pct}%</span>
            <div className="text-[11px] text-slate-400">{t.usage_percentage}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pl-2 mb-3">
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                sim2Pct >= 90 ? 'bg-red-500' : sim2Pct >= 75 ? 'bg-amber-500' : 'bg-orange-500'
              }`}
              style={{ width: `${sim2Pct}%` }}
            ></div>
          </div>
        </div>

        {/* Usage Stats Row */}
        <div className="grid grid-cols-2 gap-3 pl-2 pt-1 text-xs">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <div className="text-slate-400 text-[11px]">{t.today_consumption}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
              {formatBytes(todayRecord.sim2Bytes).full}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Monthly: {formatBytes(sim2MonthUsed).full} / {formatBytesGb(sim2.monthlyLimitBytes)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
            <div className="text-slate-400 text-[11px]">{t.remaining_data}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 text-sm mt-0.5">
              {formatBytes(sim2Remaining).full}
            </div>
            <div className="text-[10px] text-orange-600 dark:text-orange-400 font-medium mt-1">
              {t.recommended_budget}: {formatBytes(forecast2.recommendedDailyBudgetBytes).full}/day
            </div>
          </div>
        </div>

        {/* SIM 2 Daily Limit Guard */}
        {sim2.dailyLimitEnabled && (
          <div className="pl-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{t.enable_daily_limit}</span>
                {sim2DailyRawPct >= 100 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold">
                    {t.daily_limit_reached}
                  </span>
                )}
              </div>
              <span className={`font-semibold ${
                sim2DailyRawPct >= 100
                  ? 'text-red-600 dark:text-red-400'
                  : sim2DailyRawPct >= 80
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-orange-600 dark:text-orange-400'
              }`}>
                {formatBytes(todayRecord.sim2Bytes).full} / {formatBytes(sim2DailyLimit).full} ({sim2DailyRawPct}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  sim2DailyRawPct >= 100 ? 'bg-red-500' : sim2DailyRawPct >= 80 ? 'bg-amber-500' : 'bg-orange-500'
                }`}
                style={{ width: `${sim2DailyPct}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Wi-Fi Card (Green Accent) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
        <div className="flex items-center justify-between mb-3 pl-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.wifi_title}</h3>
              <div className="text-[11px] text-slate-400">Monthly Cap: {formatBytesGb(wifi.monthlyLimitBytes)}</div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{wifiPct}%</span>
            <div className="text-[11px] text-slate-400">{t.usage_percentage}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pl-2 mb-3">
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${wifiPct}%` }}
            ></div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-3 gap-2 pl-2 text-center text-xs">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl">
            <div className="text-slate-400 text-[10px]">{t.today_consumption}</div>
            <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {formatBytes(todayRecord.wifiBytes).full}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl">
            <div className="text-slate-400 text-[10px] flex items-center justify-center gap-0.5">
              <ArrowUpRight className="w-3 h-3 text-amber-500" />
              <span>{t.upload_stat}</span>
            </div>
            <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {formatBytes(todayRecord.uploadBytes).full}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl">
            <div className="text-slate-400 text-[10px] flex items-center justify-center gap-0.5">
              <ArrowDownRight className="w-3 h-3 text-indigo-500" />
              <span>{t.download_stat}</span>
            </div>
            <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              {formatBytes(todayRecord.downloadBytes).full}
            </div>
          </div>
        </div>
      </div>

      {/* Manual Correction Callout */}
      <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-slate-500" />
          <span className="text-slate-600 dark:text-slate-300 font-medium">{t.manual_correction_prompt}</span>
        </div>
        <button
          onClick={onOpenManualEntry}
          className="px-3 py-1 bg-white dark:bg-slate-700 font-semibold text-slate-800 dark:text-slate-100 rounded-xl shadow-xs border border-slate-200 dark:border-slate-600 hover:bg-slate-100 active:scale-95"
        >
          {t.add_manual_entry}
        </button>
      </div>

      {/* Android Platform Restriction Transparency Notice */}
      <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200/50 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{t.sim_specific_note}</p>
      </div>
    </div>
  );
};
