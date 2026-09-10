import type {
  OperationalMetric,
  OperationalMetricTrend,
} from "@openshift-online/hypershell-operational-dashboard-ui";
import type {
  UserActivityStats,
  UserDailyCount,
} from "@openshift-online/hypershell-sdk";

function dailyCountsToTrend(
  daily: readonly UserDailyCount[],
): OperationalMetricTrend {
  return {
    points: daily.map((point) => ({
      label: point.date,
      value: point.count,
    })),
  };
}

export function userActivityStatsToMetric(
  stats: UserActivityStats,
): OperationalMetric {
  return {
    activeLast7Days: String(stats.active_last_7_days),
    activeLast30Days: String(stats.active_last_30_days),
    activeTrend: dailyCountsToTrend(stats.active_daily),
    createdLast7Days: String(stats.registered_last_7_days),
    createdLast30Days: String(stats.registered_last_30_days),
    id: "registered-users",
    trend: dailyCountsToTrend(stats.registration_daily),
    value: String(stats.total_registered),
  };
}

export interface UserActivityMetricsResponse {
  active_daily: { count: number; date: string }[];
  active_last_30_days: number;
  active_last_7_days: number;
  registration_daily: { count: number; date: string }[];
  registered_last_30_days: number;
  registered_last_7_days: number;
  total_registered: number;
}

export function userActivityMetricsResponseToMetric(
  stats: UserActivityMetricsResponse,
): OperationalMetric {
  return userActivityStatsToMetric({
    active_daily: stats.active_daily,
    active_last_30_days: stats.active_last_30_days,
    active_last_7_days: stats.active_last_7_days,
    registration_daily: stats.registration_daily,
    registered_last_30_days: stats.registered_last_30_days,
    registered_last_7_days: stats.registered_last_7_days,
    total_registered: stats.total_registered,
  });
}
