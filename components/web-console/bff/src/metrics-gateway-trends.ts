import { gatewayActiveSandboxesPromql } from "./metrics-gateway-sandboxes.js";
import {
  buildDashboardTrendRange,
  queryPrometheusRange,
  rangeSamplesToDailyPoints,
} from "./prometheus-range-query.js";

export const gatewayTotalTrendPromql = "sum(hypershell_gateways_total)";

export interface GatewayTrendPoint {
  date: string;
  value: number;
}

export interface GatewayTrendsResponse {
  active_sandboxes: GatewayTrendPoint[];
  gateway_total: GatewayTrendPoint[];
}

export async function queryGatewayTrends(
  prometheusUrl: string,
  timeoutMs: number,
): Promise<GatewayTrendsResponse> {
  const range = buildDashboardTrendRange();
  const [gatewayTotal, activeSandboxes] = await Promise.all([
    queryPrometheusRange(
      prometheusUrl,
      gatewayTotalTrendPromql,
      range.start,
      range.end,
      range.step,
      timeoutMs,
    ),
    queryPrometheusRange(
      prometheusUrl,
      gatewayActiveSandboxesPromql,
      range.start,
      range.end,
      range.step,
      timeoutMs,
    ),
  ]);

  return {
    active_sandboxes: rangeSamplesToDailyPoints(activeSandboxes),
    gateway_total: rangeSamplesToDailyPoints(gatewayTotal),
  };
}
