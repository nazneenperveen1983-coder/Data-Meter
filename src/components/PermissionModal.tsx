import React from 'react';
import { LanguageCode } from '../types/dataMeter';
import { translations } from '../utils/localization';
import { 
  ShieldCheck, 
  Lock, 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  ExternalLink 
} from 'lucide-react';

interface PermissionModalProps {
  lang: LanguageCode;
  hasUsagePermission: boolean;
  onTogglePermission: (granted: boolean) => void;
  onClose: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  lang,
  hasUsagePermission,
  onTogglePermission,
  onClose
}) => {
  const t = translations[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Privacy & Access Permissions</h3>
              <p className="text-[11px] text-slate-400">Transparent Android Permissions Overview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PACKAGE_USAGE_STATS permission */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 dark:text-slate-200">1. Usage Access (PACKAGE_USAGE_STATS)</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              hasUsagePermission 
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' 
                : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
            }`}>
              {hasUsagePermission ? t.granted : t.not_granted}
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
            Required by Android's <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">NetworkStatsManager</code> to accurately count mobile and Wi-Fi bytes per UID without requiring root or VPN tunnels.
          </p>
          <button
            onClick={() => onTogglePermission(!hasUsagePermission)}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs transition mt-1"
          >
            {hasUsagePermission ? 'Revoke Access (Test Denied State)' : 'Grant Usage Access Permission'}
          </button>
        </div>

        {/* POST_NOTIFICATIONS */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 dark:text-slate-200">2. Notifications (POST_NOTIFICATIONS)</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
              {t.granted}
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
            Delivers critical alerts when consumption exceeds 50%, 80%, or 100% of your data allowance.
          </p>
        </div>

        {/* Strict Privacy Commitments */}
        <div className="space-y-1.5 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Operates 100% offline with zero cloud telemetry.</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Never collects IMEI, IMSI, phone numbers, or SMS.</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>No battery-draining VPN service or accessibility hooks.</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs hover:bg-slate-200"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};
