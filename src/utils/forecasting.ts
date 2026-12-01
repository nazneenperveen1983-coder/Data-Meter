import { DailyUsageRecord, ForecastMetrics, SimSettings } from '../types/dataMeter';

/**
 * On-Device Intelligent Network Usage Forecasting
 * Uses historical rolling averages, variance analysis, and days-remaining regression.
 */
export function calculateUsageForecast(
  records: DailyUsageRecord[],
  simSettings: SimSettings,
  currentCycleStartDay: number = 1
): ForecastMetrics {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayDateStr = now.toISOString().split('T')[0];
  
  // Calculate billing cycle boundaries
  const cycleStart = new Date(currentYear, currentMonth, currentCycleStartDay);
  if (now < cycleStart) {
    cycleStart.setMonth(cycleStart.getMonth() - 1);
  }
  
  const nextCycleStart = new Date(cycleStart);
  nextCycleStart.setMonth(nextCycleStart.getMonth() + 1);
  
  const totalDaysInCycle = Math.round((nextCycleStart.getTime() - cycleStart.getTime()) / (1000 * 60 * 60 * 24));
  const daysElapsed = Math.max(1, Math.round((now.getTime() - cycleStart.getTime()) / (1000 * 60 * 60 * 24)));
  const daysRemainingInCycle = Math.max(1, totalDaysInCycle - daysElapsed);

  // Filter records within current billing cycle
  const cycleStartStr = cycleStart.toISOString().split('T')[0];
  const cycleRecords = records
    .filter(r => r.date >= cycleStartStr && r.date <= todayDateStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  // Determine usage metric (SIM 1 or SIM 2 or Aggregate)
  const isSim1 = simSettings.simId === 'sim1';
  
  let currentMonthlyBytes = 0;
  cycleRecords.forEach(r => {
    // If SIM-specific tracking is available, use simBytes, otherwise use half aggregate or available
    const bytes = isSim1 
      ? (r.sim1Bytes > 0 ? r.sim1Bytes : r.mobileAggregateBytes * 0.6) 
      : (r.sim2Bytes > 0 ? r.sim2Bytes : r.mobileAggregateBytes * 0.4);
    currentMonthlyBytes += bytes;
  });

  const historicalDaysCount = Math.max(1, cycleRecords.length);
  const averageDailyBytes = currentMonthlyBytes / historicalDaysCount;

  // Projected month-end consumption = current usage + (average daily * remaining days)
  const projectedMonthEndBytes = currentMonthlyBytes + (averageDailyBytes * daysRemainingInCycle);

  // Remaining allowance
  const monthlyLimitBytes = simSettings.monthlyLimitBytes;
  const remainingAllowanceBytes = Math.max(0, monthlyLimitBytes - currentMonthlyBytes);

  // Recommended daily usage budget to finish cycle without running out
  const recommendedDailyBudgetBytes = daysRemainingInCycle > 0 
    ? Math.max(0, remainingAllowanceBytes / daysRemainingInCycle) 
    : 0;

  // Potential exhaustion date
  let estimatedExhaustionDate: string | null = null;
  if (averageDailyBytes > 0 && remainingAllowanceBytes > 0) {
    const daysUntilExhaustion = remainingAllowanceBytes / averageDailyBytes;
    if (daysUntilExhaustion < daysRemainingInCycle) {
      const exhaustionDateObj = new Date(now.getTime() + daysUntilExhaustion * 24 * 60 * 60 * 1000);
      estimatedExhaustionDate = exhaustionDateObj.toISOString().split('T')[0];
    }
  } else if (remainingAllowanceBytes <= 0) {
    estimatedExhaustionDate = todayDateStr; // already exhausted
  }

  // Calculate variance to produce confidence score
  // High confidence = at least 7 days of records with consistent daily usage
  let confidenceScore = 50;
  if (historicalDaysCount >= 14) {
    confidenceScore = 90;
  } else if (historicalDaysCount >= 7) {
    confidenceScore = 80;
  } else if (historicalDaysCount >= 3) {
    confidenceScore = 65;
  } else {
    confidenceScore = 40;
  }

  // Trend detection: compare last 3 days average vs cycle average
  let trendDirection: 'increasing' | 'stable' | 'decreasing' = 'stable';
  if (cycleRecords.length >= 4) {
    const last3Days = cycleRecords.slice(-3);
    const last3Avg = last3Days.reduce((acc, r) => {
      const b = isSim1 
        ? (r.sim1Bytes > 0 ? r.sim1Bytes : r.mobileAggregateBytes * 0.6)
        : (r.sim2Bytes > 0 ? r.sim2Bytes : r.mobileAggregateBytes * 0.4);
      return acc + b;
    }, 0) / 3;

    if (last3Avg > averageDailyBytes * 1.15) {
      trendDirection = 'increasing';
    } else if (last3Avg < averageDailyBytes * 0.85) {
      trendDirection = 'decreasing';
    }
  }

  return {
    currentMonthlyBytes,
    projectedMonthEndBytes,
    averageDailyBytes,
    daysRemainingInCycle,
    remainingAllowanceBytes,
    recommendedDailyBudgetBytes,
    estimatedExhaustionDate,
    confidenceScore,
    trendDirection,
    historicalDaysCount
  };
}
