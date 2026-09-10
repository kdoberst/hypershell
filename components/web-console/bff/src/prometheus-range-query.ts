interface PrometheusRangeQueryResponse {
  status: string;
  data?: {
    result: {
      metric: Record<string, string>;
      values: [string, string][];
    }[];
  };
}

export interface PrometheusRangeSample {
  timestamp: number;
  value: number;
}

const secondsPerDay = 24 * 60 * 60;

export const dashboardTrendLookbackSeconds = 30 * secondsPerDay;
export const dashboardTrendStepSeconds = secondsPerDay;

function buildRangeQueryUrl(
  prometheusUrl: string,
  query: string,
  start: number,
  end: number,
  stepSeconds: number,
): URL {
  const queryUrl = new URL("/api/v1/query_range", prometheusUrl);
  queryUrl.searchParams.set("query", query);
  queryUrl.searchParams.set("start", String(start));
  queryUrl.searchParams.set("end", String(end));
  queryUrl.searchParams.set("step", String(stepSeconds));
  return queryUrl;
}

export function buildDashboardTrendRange(endSeconds: number = Math.floor(Date.now() / 1000)) {
  return {
    end: endSeconds,
    start: endSeconds - dashboardTrendLookbackSeconds,
    step: dashboardTrendStepSeconds,
  };
}

export async function queryPrometheusRange(
  prometheusUrl: string,
  query: string,
  start: number,
  end: number,
  stepSeconds: number,
  timeoutMs: number,
): Promise<PrometheusRangeSample[]> {
  const queryUrl = buildRangeQueryUrl(
    prometheusUrl,
    query,
    start,
    end,
    stepSeconds,
  );

  const controller = new AbortController();
  const timeoutReason = new Error("Prometheus range query timed out");
  const timeout = setTimeout(() => {
    controller.abort(timeoutReason);
  }, timeoutMs);

  try {
    const response = await fetch(queryUrl, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("Prometheus range query request failed");
    }

    const body = (await response.json()) as PrometheusRangeQueryResponse;
    if (body.status !== "success") {
      throw new Error("Prometheus range query returned non-success status");
    }

    const series = body.data?.result ?? [];
    if (series.length === 0) {
      return [];
    }

    return (series[0]?.values ?? []).map(([timestamp, rawValue]) => {
      const value = Number(rawValue);
      if (!Number.isFinite(value) || value < 0) {
        throw new Error("Prometheus range query returned invalid sample");
      }

      return {
        timestamp: Number(timestamp),
        value,
      };
    });
  } finally {
    clearTimeout(timeout);
  }
}

export function rangeSamplesToDailyPoints(
  samples: readonly PrometheusRangeSample[],
): { date: string; value: number }[] {
  return samples.map((sample) => ({
    date: new Date(sample.timestamp * 1000).toISOString().slice(0, 10),
    value: Math.round(sample.value),
  }));
}
