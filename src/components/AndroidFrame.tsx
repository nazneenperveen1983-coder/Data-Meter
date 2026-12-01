import React, { useState, useEffect } from 'react';
import { 
  Signal, 
  Wifi, 
  Battery, 
  LayoutDashboard, 
  History, 
  BarChart2, 
  Settings, 
  Maximize2, 
  Minimize2, 
  AlertTriangle 
} from 'lucide-react';
import { LanguageCode } from '../types/dataMeter';
import { translations } from '../utils/localization';

interface AndroidFrameProps {
  lang: LanguageCode;
  activeTab: 'dashboard' | 'history' | 'analytics' | 'settings';
  onTabChange: (tab: 'dashboard' | 'history' | 'analytics' | 'settings') => void;
  alertBanner?: { message: string; severity: 'warning' | 'critical' } | null;
  onDismissAlert?: () => void;
  children: React.ReactNode;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  lang,
  activeTab,
  onTabChange,
  alertBanner,
  onDismissAlert,
  children
}) => {
  const t = translations[lang];
  const [currentTime, setCurrentTime] = useState<string>('10:10');
  const [isFramed, setIsFramed] = useState<boolean>(true);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-0 sm:p-4 text-slate-900 dark:text-slate-100">
      {/* Frame Mode Switcher Floating Tool */}
      <div className="fixed top-3 right-3 z-40 hidden sm:flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800 text-xs text-slate-300 shadow-lg">
        <button
          onClick={() => setIsFramed(!isFramed)}
          className="flex items-center gap-1.5 hover:text-white transition"
          title="Toggle Android Device Frame"
        >
          {isFramed ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          <span className="font-medium">{isFramed ? 'Full-Width View' : 'Device Frame'}</span>
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`w-full transition-all duration-300 flex flex-col bg-slate-100 dark:bg-slate-950 ${
          isFramed
            ? 'max-w-[430px] min-h-[92vh] sm:rounded-[44px] sm:border-[9px] sm:border-slate-800 sm:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] relative overflow-hidden'
            : 'max-w-2xl min-h-screen'
        }`}
      >
        {/* Android Top Status Bar */}
        <div className="sticky top-0 z-30 bg-slate-100/90 dark:bg-slate-950/90 backdrop-blur-md px-5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 select-none">
          <span className="tracking-tight">{currentTime}</span>

          <div className="flex items-center gap-2.5">
            {/* Dual SIM Icons: Blue & Orange indicators */}
            <div className="flex items-center gap-0.5">
              <span className="text-[9px] font-black text-blue-500">1</span>
              <Signal className="w-3.5 h-3.5 text-blue-500" />
            </div>

            <div className="flex items-center gap-0.5">
              <span className="text-[9px] font-black text-orange-500">2</span>
              <Signal className="w-3.5 h-3.5 text-orange-500" />
            </div>

            <Wifi className="w-3.5 h-3.5 text-emerald-500" />

            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-500 font-mono">92%</span>
              <Battery className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            </div>
          </div>
        </div>

        {/* Smart Threshold Alert Banner (If triggered) */}
        {alertBanner && (
          <div
            className={`mx-4 mt-2 p-3 rounded-2xl border flex items-center justify-between text-xs animate-in fade-in ${
              alertBanner.severity === 'critical'
                ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle
                className={`w-4 h-4 shrink-0 ${
                  alertBanner.severity === 'critical' ? 'text-red-500' : 'text-amber-500'
                }`}
              />
              <span className="font-semibold leading-tight">{alertBanner.message}</span>
            </div>
            {onDismissAlert && (
              <button
                onClick={onDismissAlert}
                className={`text-xs font-bold hover:underline ml-2 shrink-0 ${
                  alertBanner.severity === 'critical'
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 px-4 pt-3 overflow-y-auto">
          {children}
        </div>

        {/* Android Material 3 Bottom Navigation Bar */}
        <div className="sticky bottom-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 px-3 py-2 flex items-center justify-around">
          {[
            { id: 'dashboard' as const, label: t.dashboard, icon: LayoutDashboard },
            { id: 'history' as const, label: t.history, icon: History },
            { id: 'analytics' as const, label: t.analytics, icon: BarChart2 },
            { id: 'settings' as const, label: t.settings, icon: Settings }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition active:scale-95 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition ${
                    isActive ? 'bg-indigo-50 dark:bg-indigo-950/70' : 'bg-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Android Home Navigation Gesture Pill */}
        <div className="w-full flex justify-center py-1.5 bg-white dark:bg-slate-900 select-none">
          <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};
