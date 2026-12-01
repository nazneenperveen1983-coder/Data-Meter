import React, { useState } from 'react';
import { 
  DailyUsageRecord, 
  ForecastMetrics, 
  SimSettings, 
  WifiSettings, 
  LanguageCode 
} from '../types/dataMeter';
import { translations } from '../utils/localization';
import { formatBytes, formatBytesGb } from '../utils/formatters';
import { 
  DoughnutChart, 
  DailyBarChart, 
  UploadDownloadLineChart 
} from './charts/CanvasCharts';
import { 
  BrainCircuit, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Calendar, 
  ShieldAlert, 
  Zap, 
  PieChart, 
  BarChart3, 
  CheckCircle2, 
  HelpCircle 
} from 'lucide-react';

interface AnalyticsScreenProps {
  lang: LanguageCode;
  records: DailyUsageRecord[];
  forecast1: ForecastMetrics;
  forecast2: ForecastMetrics;
  sim1: SimSettings;
  sim2: SimSettings;
  wifi: WifiSettings;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({
  lang,
  records,
  forecast1,
  forecast2,
  sim1,
  sim2,
  wifi
}) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // 7-day slice for weekly metrics
  const last7Days = records.slice(-7);
  const weeklyTotalBytes = last7Days.reduce((acc, r) => acc + r.mobileAggregateBytes + r.wifiBytes, 0);
  const weeklyDailyAvgBytes = last7Days.length > 0 ? weeklyTotalBytes / last7Days.length : 0;

  let highestDay = last7Days[0];
  let lowestDay = last7Days[0];
  last7Days.forEach(r => {
    const total = r.mobileAggregateBytes + r.wifiBytes;
    const highTotal = highestDay ? highestDay.mobileAggregateBytes + highestDay.wifiBytes : 0;
    const lowTotal = lowestDay ? lowestDay.mobileAggregateBytes + lowestDay.wifiBytes : Infinity;
    if (total > highTotal) highestDay = r;
    if (total < lowTotal) lowestDay = r;
  });

  // 30-day aggregates for doughnut
  const last30Days = records.slice(-30);
  const sim1Total = last30Days.reduce((acc, r) => acc + (r.sim1Bytes || r.mobileAggregateBytes * 0.6), 0);
  const sim2Total = last30Days.reduce((acc, r) => acc + (r.sim2Bytes || r.mobileAggregateBytes * 0.4), 0);
  const wifiTotal = last30Days.reduce((acc, r) => acc + r.wifiBytes, 0);

  return (
    <div className="space-y-4 pb-20">
      {/* Tab Switcher */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-semibold">
        <button
          onClick={() => setActiveTab('daily')}
          className={`flex-1 py-2 rounded-xl transition text-center ${
            activeTab === 'daily' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
          }`}
        >
          {t.daily_tab}
        </button>
        <button
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-2 rounded-xl transition text-center ${
            activeTab === 'weekly' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
          }`}
        >
          {t.weekly_tab}
        </button>
        <button
          onClick={() => setActiveTab('monthly')}
          className={`flex-1 py-2 rounded-xl transition text-center ${
            activeTab === 'monthly' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
          }`}
        >
          {t.monthly_tab}
        </button>
      </div>

      {/* Intelligent On-Device Forecasting Card */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden border border-indigo-500/20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-100">{t.forecasting_title}</h3>
              <span className="text-[10px] text-indigo-300 font-medium">Offline Statistical ML Engine</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>{forecast1.confidenceScore}% {t.confidence_index}</span>
          </div>
        </div>

        {/* Prediction summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-3">
          <div className="bg-white/5 backdrop-blur-sm p-3 rounded-2xl border border-white/10">
            <div className="text-[10px] text-slate-400">{t.projected_month_end}</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {formatBytes(forecast1.projectedMonthEndBytes).full}
            </div>
            <div className="text-[10px] text-indigo-300 mt-0.5">
              Limit: {formatBytesGb(sim1.monthlyLimitBytes)}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-3 rounded-2xl border border-white/10">
            <div className="text-[10px] text-slate-400">{t.recommended_budget}</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {formatBytes(forecast1.recommendedDailyBudgetBytes).full}/d
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">
              {forecast1.daysRemainingInCycle} {t.days_left}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm p-3 rounded-2xl border border-white/10 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-slate-400">{t.est_exhaustion_date}</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {forecast1.estimatedExhaustionDate || 'Safe (No runout)'}
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5 flex items-center gap-1">
              <span>{t.trend_state}:</span>
              <span className={forecast1.trendDirection === 'increasing' ? 'text-amber-400' : 'text-emerald-400'}>
                {forecast1.trendDirection === 'increasing' ? t.trend_increasing : t.trend_stable}
              </span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-300/80 leading-relaxed border-t border-white/10 pt-2.5">
          {forecast1.projectedMonthEndBytes > sim1.monthlyLimitBytes ? (
            <span className="text-amber-300 font-medium flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              {t.warning_projection}
            </span>
          ) : (
            <span className="text-emerald-300 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {t.safe_projection}
            </span>
          )}
        </p>
      </div>

      {/* Doughnut Chart Card: Traffic Distribution */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <PieChart className="w-4 h-4 text-indigo-500" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.charts_distribution}</h3>
        </div>
        <DoughnutChart
          sim1Bytes={sim1Total}
          sim2Bytes={sim2Total}
          wifiBytes={wifiTotal}
          sim1Color={sim1.color}
          sim2Color={sim2.color}
          sim1Label={sim1.name}
          sim2Label={sim2.name}
        />
      </div>

      {/* Bar Chart Card: Daily Consumption */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.charts_daily_bar}</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Last 7 Days</span>
        </div>
        <DailyBarChart records={records} limitDays={7} sim1Color={sim1.color} />
      </div>

      {/* Line Chart Card: Upload vs Download */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.charts_up_down}</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Last 14 Days</span>
        </div>
        <UploadDownloadLineChart records={records} limitDays={14} />
      </div>

      {/* Weekly Analytics Breakdown */}
      {activeTab === 'weekly' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">7-Day Statistical Summary</h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
              <div className="text-slate-400">Weekly Total</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-base mt-0.5">
                {formatBytes(weeklyTotalBytes).full}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
              <div className="text-slate-400">Daily Average</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-base mt-0.5">
                {formatBytes(weeklyDailyAvgBytes).full}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
              <div className="text-slate-400">Highest Usage Day</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {highestDay ? `${highestDay.date} (${formatBytes(highestDay.mobileAggregateBytes + highestDay.wifiBytes).full})` : 'N/A'}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
              <div className="text-slate-400">Lowest Usage Day</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {lowestDay ? `${lowestDay.date} (${formatBytes(lowestDay.mobileAggregateBytes + lowestDay.wifiBytes).full})` : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
