interface PrometheusQueryResponse {
  status: string;
  data?: {
    result: {
      metric: Record<string, string>;
      value: [string, string];
    }[];
  };
}

export interface PrometheusLabeledSample {
  labels: Record<string, string>;
  value: number;
}

async function queryPrometheus(
  prometheusUrl: string,
  query: string,
  timeoutMs: number,
): Promise<PrometheusQueryResponse> {
  const queryUrl = new URL("/api/v1/query", prometheusUrl);
  queryUrl.searchParams.set("query", query);

  const controller = new AbortController();
  const timeoutReason = new Error("Prometheus query timed out");
  const timeout = setTimeout(() => {
    controller.abort(timeoutReason);
  }, timeoutMs);

  try {
    const response = await fetch(queryUrl, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("Prometheus query request failed");
    }

    const body = (await response.json()) as PrometheusQueryResponse;
    if (body.status !== "success") {
      throw new Error("Prometheus query returned non-success status");
    }

    return body;
  } finally {
    clearTimeout(timeout);
  }
}

export async function queryPrometheusInstantScalar(
  prometheusUrl: string,
  query: string,
  timeoutMs: number,
): Promise<number> {
  const body = await queryPrometheus(prometheusUrl, query, timeoutMs);
  const samples = body.data?.result ?? [];
  if (samples.length === 0) {
    return 0;
  }

  const rawValue = samples[0]?.value[1];
  if (rawValue === undefined) {
    throw new Error("Prometheus query returned invalid sample");
  }

  const value = Number(rawValue);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Prometheus query returned invalid sample");
  }

  return value;
}

export async function queryPrometheusInstantVector(
  prometheusUrl: string,
  query: string,
  timeoutMs: number,
): Promise<PrometheusLabeledSample[]> {
  const body = await queryPrometheus(prometheusUrl, query, timeoutMs);

  return (body.data?.result ?? []).map((sample) => {
    const rawValue = sample.value[1];
    const value = Number(rawValue);
    if (!Number.isFinite(value) || value < 0) {
      throw new Error("Prometheus query returned invalid sample");
    }

    return {
      labels: sample.metric,
      value: Math.round(value),
    };
  });
}
