const metricsUnavailableBody = {
  error: "Metrics unavailable",
  statusCode: 502,
} as const;

const gatewayPhases = [
  "Running",
  "Provisioning",
  "Degraded",
  "Failed",
] as const;

type GatewayPhase = (typeof gatewayPhases)[number];

interface PrometheusQueryResponse {
  status: string;
  data?: {
    result?: {
      metric?: Record<string, string>;
      value?: [number, string];
    }[];
  };
}

export interface GatewayMetricsPayload {
  counts: Record<GatewayPhase, number>;
}

function parseSampleValue(value: string | undefined): number {
  if (value === undefined) {
    return 0;
  }
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}

export async function queryPrometheus(
  prometheusUrl: string,
  query: string,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<PrometheusQueryResponse> {
  const url = new URL("/api/v1/query", prometheusUrl);
  url.searchParams.set("query", query);

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  const abortListener = () => {
    controller.abort();
  };
  signal?.addEventListener("abort", abortListener, { once: true });

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Prometheus returned HTTP ${String(response.status)}`);
    }
    return (await response.json()) as PrometheusQueryResponse;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abortListener);
  }
}

function metricValueForLabel(
  response: PrometheusQueryResponse,
  label: string,
  labelValue: string,
): number {
  const results = response.data?.result ?? [];
  for (const sample of results) {
    if (sample.metric?.[label] === labelValue) {
      return parseSampleValue(sample.value?.[1]);
    }
  }
  return 0;
}

export function gatewayMetricsFromPrometheus(
  response: PrometheusQueryResponse,
): GatewayMetricsPayload {
  const counts = Object.fromEntries(
    gatewayPhases.map((phase) => [
      phase,
      metricValueForLabel(response, "phase", phase),
    ]),
  ) as Record<GatewayPhase, number>;

  return { counts };
}

export async function fetchGatewayMetricsFromPrometheus(
  prometheusUrl: string,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<GatewayMetricsPayload> {
  const response = await queryPrometheus(
    prometheusUrl,
    "hypershell_gateways_total",
    timeoutMs,
    signal,
  );
  if (response.status !== "success") {
    throw new Error("Prometheus query failed");
  }
  return gatewayMetricsFromPrometheus(response);
}

export interface UserMetricsPayload {
  count: number;
}

export function userMetricsFromPrometheus(
  response: PrometheusQueryResponse,
): UserMetricsPayload {
  const sample = response.data?.result?.[0];
  return { count: parseSampleValue(sample?.value?.[1]) };
}

export async function fetchUserMetricsFromPrometheus(
  prometheusUrl: string,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<UserMetricsPayload> {
  const response = await queryPrometheus(
    prometheusUrl,
    "hypershell_users_registered_total",
    timeoutMs,
    signal,
  );
  if (response.status !== "success") {
    throw new Error("Prometheus query failed");
  }
  return userMetricsFromPrometheus(response);
}

export function metricsUnavailableResponse(reply: {
  code(statusCode: number): unknown;
  header(name: string, value: string): unknown;
}) {
  reply.header("Cache-Control", "no-store");
  reply.code(502);
  return metricsUnavailableBody;
}

export { gatewayPhases, metricsUnavailableBody };
