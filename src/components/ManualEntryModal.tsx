import React, { useState } from 'react';
import { DailyUsageRecord, LanguageCode } from '../types/dataMeter';
import { translations } from '../utils/localization';
import { mbToBytes } from '../utils/formatters';
import { X, Sliders, Calendar, Check, Save } from 'lucide-react';

interface ManualEntryModalProps {
  lang: LanguageCode;
  initialRecord?: DailyUsageRecord | null;
  onSave: (record: DailyUsageRecord) => void;
  onClose: () => void;
}

export const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  lang,
  initialRecord,
  onSave,
  onClose
}) => {
  const t = translations[lang];

  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(initialRecord?.date || todayStr);
  const [sim1Mb, setSim1Mb] = useState(
    initialRecord ? Math.round(initialRecord.sim1Bytes / (1024 * 1024)).toString() : '450'
  );
  const [sim2Mb, setSim2Mb] = useState(
    initialRecord ? Math.round(initialRecord.sim2Bytes / (1024 * 1024)).toString() : '280'
  );
  const [wifiMb, setWifiMb] = useState(
    initialRecord ? Math.round(initialRecord.wifiBytes / (1024 * 1024)).toString() : '1200'
  );
  const [uploadMb, setUploadMb] = useState(
    initialRecord ? Math.round(initialRecord.uploadBytes / (1024 * 1024)).toString() : '180'
  );
  const [downloadMb, setDownloadMb] = useState(
    initialRecord ? Math.round(initialRecord.downloadBytes / (1024 * 1024)).toString() : '1750'
  );
  const [isCorrection, setIsCorrection] = useState(initialRecord?.isCorrection ?? true);
  const [notes, setNotes] = useState(initialRecord?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s1 = mbToBytes(parseFloat(sim1Mb) || 0);
    const s2 = mbToBytes(parseFloat(sim2Mb) || 0);
    const wf = mbToBytes(parseFloat(wifiMb) || 0);
    const up = mbToBytes(parseFloat(uploadMb) || 0);
    const down = mbToBytes(parseFloat(downloadMb) || 0);
    const mobileAgg = s1 + s2;

    const record: DailyUsageRecord = {
      id: initialRecord?.id || `manual_${date}_${Date.now()}`,
      date,
      timestamp: new Date(date).getTime() || Date.now(),
      sim1Bytes: s1,
      sim2Bytes: s2,
      mobileAggregateBytes: mobileAgg,
      wifiBytes: wf,
      uploadBytes: up,
      downloadBytes: down,
      dataSource: 'manual',
      isCorrection,
      notes: notes.trim(),
      lastSyncedAt: Date.now()
    };

    onSave(record);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-5 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{t.manual_entry_title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-slate-600 dark:text-slate-400 font-semibold mb-1 block">{t.date_label}</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-blue-600 dark:text-blue-400 font-semibold mb-1 block">SIM 1 Data (MB)</label>
              <input
                type="number"
                value={sim1Mb}
                onChange={e => setSim1Mb(e.target.value)}
                placeholder="MB"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-pink-600 dark:text-pink-400 font-semibold mb-1 block">SIM 2 Data (MB)</label>
              <input
                type="number"
                value={sim2Mb}
                onChange={e => setSim2Mb(e.target.value)}
                placeholder="MB"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-emerald-600 dark:text-emerald-400 font-semibold mb-1 block">Wi-Fi Data (MB)</label>
            <input
              type="number"
              value={wifiMb}
              onChange={e => setWifiMb(e.target.value)}
              placeholder="MB"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-amber-600 dark:text-amber-400 font-semibold mb-1 block">Upload (MB)</label>
              <input
                type="number"
                value={uploadMb}
                onChange={e => setUploadMb(e.target.value)}
                placeholder="MB"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-indigo-600 dark:text-indigo-400 font-semibold mb-1 block">Download (MB)</label>
              <input
                type="number"
                value={downloadMb}
                onChange={e => setDownloadMb(e.target.value)}
                placeholder="MB"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Entry Type */}
          <div className="pt-2">
            <label className="text-slate-600 dark:text-slate-400 font-semibold mb-1.5 block">Record Classification</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsCorrection(true)}
                className={`py-2 px-3 rounded-2xl text-[11px] font-semibold border transition ${
                  isCorrection 
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50 dark:bg-slate-800 border-transparent text-slate-500'
                }`}
              >
                {t.type_correction}
              </button>
              <button
                type="button"
                onClick={() => setIsCorrection(false)}
                className={`py-2 px-3 rounded-2xl text-[11px] font-semibold border transition ${
                  !isCorrection 
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                    : 'bg-slate-50 dark:bg-slate-800 border-transparent text-slate-500'
                }`}
              >
                {t.type_measurement}
              </button>
            </div>
          </div>

          <div>
            <label className="text-slate-600 dark:text-slate-400 font-semibold mb-1 block">Reason / Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Carrier SMS correction, Hotspot adjustment"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-200"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <Save className="w-4 h-4" />
              <span>{t.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
