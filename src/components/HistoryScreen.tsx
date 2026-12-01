import React, { useState } from 'react';
import { DailyUsageRecord, LanguageCode } from '../types/dataMeter';
import { translations } from '../utils/localization';
import { formatBytes, formatDateString } from '../utils/formatters';
import { 
  Download, 
  FileSpreadsheet, 
  FileCode, 
  PlusCircle, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Cpu, 
  Edit3, 
  Sparkles 
} from 'lucide-react';

interface HistoryScreenProps {
  lang: LanguageCode;
  records: DailyUsageRecord[];
  onExportCSV: () => void;
  onExportJSON: () => void;
  onAddManualEntry: () => void;
  onEditRecord: (record: DailyUsageRecord) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  lang,
  records,
  onExportCSV,
  onExportJSON,
  onAddManualEntry,
  onEditRecord
}) => {
  const t = translations[lang];
  const [filterDays, setFilterDays] = useState<7 | 30 | 90>(30);

  // Filter records
  const displayRecords = records
    .slice(-filterDays)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.history_title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.history_subtitle}</p>
          </div>

          <button
            onClick={onAddManualEntry}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-semibold shadow-xs transition active:scale-95 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.add_manual_entry}</span>
          </button>
        </div>

        {/* Export Buttons & Day Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl text-xs font-semibold">
            <button
              onClick={() => setFilterDays(7)}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterDays === 7 ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
              }`}
            >
              {t.filter_7days}
            </button>
            <button
              onClick={() => setFilterDays(30)}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterDays === 30 ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
              }`}
            >
              {t.filter_30days}
            </button>
            <button
              onClick={() => setFilterDays(90)}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterDays === 90 ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-500'
              }`}
            >
              {t.filter_90days}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onExportCSV}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-medium hover:bg-emerald-100 transition active:scale-95"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={onExportJSON}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-medium hover:bg-blue-100 transition active:scale-95"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="space-y-3">
        {displayRecords.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center text-slate-400 text-xs">
            {t.no_history}
          </div>
        ) : (
          displayRecords.map(r => {
            const totalDayBytes = r.mobileAggregateBytes + r.wifiBytes;
            const isSystem = r.dataSource === 'system';
            const isDemo = r.dataSource === 'demo';

            return (
              <div
                key={r.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xs hover:border-slate-200 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      {formatDateString(r.date, lang)}
                    </span>

                    {/* Source badge */}
                    {isSystem ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-medium">
                        {t.system_data}
                      </span>
                    ) : isDemo ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-medium flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        {t.demo_data}
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-medium">
                        {r.isCorrection ? t.correction_tag : t.measurement_tag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                      {formatBytes(totalDayBytes).full}
                    </span>
                    <button
                      onClick={() => onEditRecord(r)}
                      title={t.edit_entry}
                      className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 active:scale-95"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub metrics grid */}
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-50 dark:border-slate-800/80 text-center text-xs">
                  <div className="bg-blue-50/50 dark:bg-blue-950/20 p-2 rounded-2xl">
                    <div className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">SIM 1</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {formatBytes(r.sim1Bytes).full}
                    </div>
                  </div>

                  <div className="bg-pink-50/50 dark:bg-pink-950/20 p-2 rounded-2xl">
                    <div className="text-[10px] text-pink-600 dark:text-pink-400 font-medium">SIM 2</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {formatBytes(r.sim2Bytes).full}
                    </div>
                  </div>

                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2 rounded-2xl">
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Wi-Fi</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {formatBytes(r.wifiBytes).full}
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/40 p-2 rounded-2xl">
                    <div className="text-[10px] text-slate-400 font-medium">Up / Down</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-[11px] mt-0.5">
                      {formatBytes(r.uploadBytes).value} / {formatBytes(r.downloadBytes).value}
                    </div>
                  </div>
                </div>

                {r.notes && (
                  <div className="mt-2 text-[10px] text-slate-400 italic">
                    Note: {r.notes}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
