import type { OperationalMetricTrend } from "@openshift-online/hypershell-operational-dashboard-ui";

export interface DailyMetricPoint {
  date: string;
  value: number;
}

export function dailyPointsToMetricTrend(
  points: readonly DailyMetricPoint[],
): OperationalMetricTrend | undefined {
  if (points.length < 2) {
    return undefined;
  }

  return {
    points: points.map((point) => ({
      label: point.date,
      value: point.value,
    })),
  };
}
