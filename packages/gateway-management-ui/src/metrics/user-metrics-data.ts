export const userMetricsQueryKey = ["users", "metrics"] as const;

export async function fetchRegisteredUserMetrics(
  signal?: AbortSignal,
): Promise<number> {
  const response = await fetch("/api/metrics/users", {
    credentials: "same-origin",
    signal,
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch registered user metrics: ${String(response.status)}`,
    );
  }
  const body = (await response.json()) as { count: number };
  return body.count ?? 0;
}
