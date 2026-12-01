import React, { useState } from 'react';
import { AppUsageRecord, LanguageCode } from '../types/dataMeter';
import { translations } from '../utils/localization';
import { formatBytes } from '../utils/formatters';
import { 
  Search, 
  ArrowLeft, 
  Tv, 
  MessageCircle, 
  Globe, 
  Gamepad2, 
  Cpu, 
  Smartphone, 
  Wifi, 
  Signal, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter 
} from 'lucide-react';

interface AppUsageScreenProps {
  lang: LanguageCode;
  todayApps: AppUsageRecord[];
  monthApps: AppUsageRecord[];
  onBack: () => void;
}

export const AppUsageScreen: React.FC<AppUsageScreenProps> = ({
  lang,
  todayApps,
  monthApps,
  onBack
}) => {
  const t = translations[lang];
  const [timeFilter, setTimeFilter] = useState<'today' | 'month'>('today');
  const [countFilter, setCountFilter] = useState<'all' | 'top5' | 'top10'>('all');
  const [sortBy, setSortBy] = useState<'total' | 'mobile' | 'wifi' | 'name'>('total');
  const [searchQuery, setSearchQuery] = useState('');

  const currentList = timeFilter === 'today' ? todayApps : monthApps;

  // Search and filter
  let filtered = currentList.filter(app => 
    app.appName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.packageName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sorting
  filtered.sort((a, b) => {
    if (sortBy === 'total') return b.totalBytes - a.totalBytes;
    if (sortBy === 'mobile') return b.mobileBytes - a.mobileBytes;
    if (sortBy === 'wifi') return b.wifiBytes - a.wifiBytes;
    if (sortBy === 'name') return a.appName.localeCompare(b.appName);
    return 0;
  });

  // Limit count
  if (countFilter === 'top5') {
    filtered = filtered.slice(0, 5);
  } else if (countFilter === 'top10') {
    filtered = filtered.slice(0, 10);
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'video': return <Tv className="w-4 h-4 text-rose-500" />;
      case 'social': return <MessageCircle className="w-4 h-4 text-blue-500" />;
      case 'browsing': return <Globe className="w-4 h-4 text-amber-500" />;
      case 'gaming': return <Gamepad2 className="w-4 h-4 text-purple-500" />;
      case 'system': return <Cpu className="w-4 h-4 text-slate-500" />;
      default: return <Smartphone className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.app_usage_title}</h2>
          <p className="text-xs text-slate-400">Android NetworkStatsManager UID Telemetry</p>
        </div>
      </div>

      {/* Time & Count Filter Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setTimeFilter('today')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeFilter === 'today' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
            }`}
          >
            {t.time_today}
          </button>
          <button
            onClick={() => setTimeFilter('month')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeFilter === 'month' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
            }`}
          >
            {t.time_month}
          </button>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setCountFilter('all')}
            className={`px-2.5 py-1.5 rounded-xl transition ${countFilter === 'all' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'}`}
          >
            {t.filter_all}
          </button>
          <button
            onClick={() => setCountFilter('top5')}
            className={`px-2.5 py-1.5 rounded-xl transition ${countFilter === 'top5' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'}`}
          >
            {t.filter_top5}
          </button>
          <button
            onClick={() => setCountFilter('top10')}
            className={`px-2.5 py-1.5 rounded-xl transition ${countFilter === 'top10' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'}`}
          >
            {t.filter_top10}
          </button>
        </div>
      </div>

      {/* Search Bar & Sorting */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t.search_apps}
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          aria-label="Sort applications by"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-2xl px-3 py-2 focus:outline-none"
        >
          <option value="total">{t.sort_highest}</option>
          <option value="mobile">{t.sort_mobile}</option>
          <option value="wifi">{t.sort_wifi}</option>
          <option value="name">{t.sort_name}</option>
        </select>
      </div>

      {/* App List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            {t.no_apps_found}
          </div>
        ) : (
          filtered.map(app => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {getCategoryIcon(app.appCategory)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-tight">{app.appName}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">{app.packageName}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    {formatBytes(app.totalBytes).full}
                  </div>
                  <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {app.percentOfTotal}% of total
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 rounded-full" 
                  style={{ width: `${Math.min(100, app.percentOfTotal * 2.5)}%` }}
                ></div>
              </div>

              {/* Breakdown metrics */}
              <div className="grid grid-cols-4 gap-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1">
                  <Signal className="w-3 h-3 text-blue-500" />
                  <span>{formatBytes(app.mobileBytes).full}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Wifi className="w-3 h-3 text-emerald-500" />
                  <span>{formatBytes(app.wifiBytes).full}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <ArrowUpRight className="w-3 h-3 text-amber-500" />
                  <span>{formatBytes(app.uploadBytes).full}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <ArrowDownRight className="w-3 h-3 text-indigo-500" />
                  <span>{formatBytes(app.downloadBytes).full}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
