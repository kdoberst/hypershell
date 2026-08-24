import type { OperationalDashboardRefreshStatus } from "../application/dashboard-types";

export const operationalDashboardMetricsQueryRoot = [
  "operational-dashboard",
  "metrics",
] as const;

export const operationalDashboardRefreshCadenceMilliseconds = 15 * 60 * 1000;

export const operationalDashboardRefreshPollMilliseconds =
  operationalDashboardRefreshCadenceMilliseconds;

export const operationalDashboardStaleMilliseconds =
  operationalDashboardRefreshCadenceMilliseconds;

export function operationalDashboardMetricsQueryKey() {
  return [...operationalDashboardMetricsQueryRoot] as const;
}

function padTimeUnit(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatOperationalDashboardRefreshTimestamp(date: Date): string {
  return `${String(date.getUTCFullYear())}-${padTimeUnit(date.getUTCMonth() + 1)}-${padTimeUnit(date.getUTCDate())} ${padTimeUnit(date.getUTCHours())}:${padTimeUnit(date.getUTCMinutes())} UTC`;
}

export function formatOperationalDashboardCadence(
  cadenceMilliseconds: number = operationalDashboardRefreshCadenceMilliseconds,
): string {
  const minutes = cadenceMilliseconds / 60_000;

  if (minutes < 60) {
    return minutes === 1 ? "every minute" : `every ${String(minutes)} minutes`;
  }

  const hours = minutes / 60;
  return hours === 1 ? "every hour" : `every ${String(hours)} hours`;
}

export function buildOperationalDashboardRefreshStatus(
  lastSuccessfulRefresh: Date,
  sourceNote: string,
): OperationalDashboardRefreshStatus {
  return {
    cadence: formatOperationalDashboardCadence(),
    lastSuccessfulRefresh: formatOperationalDashboardRefreshTimestamp(
      lastSuccessfulRefresh,
    ),
    sourceNote,
  };
}
