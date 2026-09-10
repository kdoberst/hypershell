import {
  queryPrometheusInstantScalar,
  queryPrometheusInstantVector,
} from "./prometheus-instant-query.js";

export const usersRegisteredTotalPromql = "hypershell_users_registered_total";
export const usersRegisteredLast7DaysPromql =
  "hypershell_users_registered_last_7_days_total";
export const usersRegisteredLast30DaysPromql =
  "hypershell_users_registered_last_30_days_total";
export const usersActiveLast7DaysPromql =
  "hypershell_users_active_last_7_days_total";
export const usersActiveLast30DaysPromql =
  "hypershell_users_active_last_30_days_total";
export const usersRegistrationDailyPromql = "hypershell_users_registration_daily";
export const usersActiveDailyPromql = "hypershell_users_active_daily";

export interface UserDailyCount {
  count: number;
  date: string;
}

export interface UserActivityResponse {
  active_daily: UserDailyCount[];
  active_last_30_days: number;
  active_last_7_days: number;
  registration_daily: UserDailyCount[];
  registered_last_30_days: number;
  registered_last_7_days: number;
  total_registered: number;
}

function dailySamplesToSeries(
  samples: { labels: Record<string, string>; value: number }[],
): UserDailyCount[] {
  return samples
    .map((sample) => ({
      count: sample.value,
      date: sample.labels.date ?? "",
    }))
    .filter((point) => point.date.length > 0)
    .sort((left, right) => left.date.localeCompare(right.date));
}

export async function queryUserActivity(
  prometheusUrl: string,
  timeoutMs: number,
): Promise<UserActivityResponse> {
  const [
    totalRegistered,
    registeredLast7Days,
    registeredLast30Days,
    activeLast7Days,
    activeLast30Days,
    registrationDaily,
    activeDaily,
  ] = await Promise.all([
    queryPrometheusInstantScalar(
      prometheusUrl,
      usersRegisteredTotalPromql,
      timeoutMs,
    ),
    queryPrometheusInstantScalar(
      prometheusUrl,
      usersRegisteredLast7DaysPromql,
      timeoutMs,
    ),
    queryPrometheusInstantScalar(
      prometheusUrl,
      usersRegisteredLast30DaysPromql,
      timeoutMs,
    ),
    queryPrometheusInstantScalar(
      prometheusUrl,
      usersActiveLast7DaysPromql,
      timeoutMs,
    ),
    queryPrometheusInstantScalar(
      prometheusUrl,
      usersActiveLast30DaysPromql,
      timeoutMs,
    ),
    queryPrometheusInstantVector(
      prometheusUrl,
      usersRegistrationDailyPromql,
      timeoutMs,
    ),
    queryPrometheusInstantVector(
      prometheusUrl,
      usersActiveDailyPromql,
      timeoutMs,
    ),
  ]);

  return {
    active_daily: dailySamplesToSeries(activeDaily),
    active_last_30_days: Math.round(activeLast30Days),
    active_last_7_days: Math.round(activeLast7Days),
    registration_daily: dailySamplesToSeries(registrationDaily),
    registered_last_30_days: Math.round(registeredLast30Days),
    registered_last_7_days: Math.round(registeredLast7Days),
    total_registered: Math.round(totalRegistered),
  };
}
