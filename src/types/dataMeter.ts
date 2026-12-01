/**
 * AI Smart Data Meter - Core Data Types & Models
 * Mirroring Android Room entities and Kotlin data classes
 */

export type DataSourceType = 'system' | 'manual' | 'demo';

export interface DailyUsageRecord {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  sim1Bytes: number;
  sim2Bytes: number;
  mobileAggregateBytes: number;
  wifiBytes: number;
  uploadBytes: number;
  downloadBytes: number;
  dataSource: DataSourceType;
  isCorrection?: boolean;
  notes?: string;
  lastSyncedAt: number;
}

export interface AppUsageRecord {
  id: string;
  packageName: string;
  appName: string;
  iconUrl?: string;
  appCategory: 'social' | 'video' | 'productivity' | 'browsing' | 'gaming' | 'system';
  mobileBytes: number;
  wifiBytes: number;
  uploadBytes: number;
  downloadBytes: number;
  totalBytes: number;
  percentOfTotal: number;
}

export interface SimSettings {
  simId: 'sim1' | 'sim2';
  name: string;
  carrierName: string;
  color: string;
  monthlyLimitBytes: number;
  dailyLimitEnabled: boolean;
  dailyLimitBytes: number;
  billingCycleDay: number; // 1-31
  packExpiryDate: string; // YYYY-MM-DD
  enabled: boolean;
  isSimSpecificAvailable: boolean; // Android platform restriction indicator
}

export interface WifiSettings {
  monthlyLimitBytes: number;
  billingCycleDay: number;
  enabled: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  alert50: boolean;
  alert80: boolean;
  alert100: boolean;
  soundEnabled: boolean;
}

export interface ForecastMetrics {
  currentMonthlyBytes: number;
  projectedMonthEndBytes: number;
  averageDailyBytes: number;
  daysRemainingInCycle: number;
  remainingAllowanceBytes: number;
  recommendedDailyBudgetBytes: number;
  estimatedExhaustionDate: string | null;
  confidenceScore: number; // 0 - 100
  trendDirection: 'increasing' | 'stable' | 'decreasing';
  historicalDaysCount: number;
}

export type LanguageCode = 'en' | 'bn';
export type ThemeMode = 'system' | 'light' | 'dark';
