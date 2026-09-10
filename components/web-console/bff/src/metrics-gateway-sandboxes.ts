import { queryPrometheusInstantScalar } from "./prometheus-instant-query.js";

export const gatewayActiveSandboxesPromql =
  "hypershell_gateways_active_sandboxes_total";

export interface GatewaySandboxesCounts {
  active_sandboxes: number;
}

export async function queryGatewaySandboxes(
  prometheusUrl: string,
  timeoutMs: number,
): Promise<GatewaySandboxesCounts> {
  const activeSandboxes = Math.round(
    await queryPrometheusInstantScalar(
      prometheusUrl,
      gatewayActiveSandboxesPromql,
      timeoutMs,
    ),
  );

  return { active_sandboxes: activeSandboxes };
}
