import type { FastifyInstance } from "fastify";

import type { ServerConfig } from "../config.js";
import {
  fetchGatewayMetricsFromPrometheus,
  fetchUserMetricsFromPrometheus,
  metricsUnavailableResponse,
} from "./prometheus.js";

const metricsTimeoutMs = 10_000;

function hasValidSession(
  request: { session: { get: (key: "accessToken") => string | undefined } },
  oidcEnabled: boolean,
): boolean {
  if (!oidcEnabled) {
    return true;
  }
  return request.session.get("accessToken") !== undefined;
}

export function registerMetricsRoutes(
  app: FastifyInstance,
  config: ServerConfig,
): void {
  const oidcEnabled = config.oidcIssuer !== undefined;

  app.get("/api/metrics/gateways", async (request, reply) => {
    if (!hasValidSession(request, oidcEnabled)) {
      reply.code(401);
      return { error: "Unauthorized", statusCode: 401 };
    }

    try {
      const metrics = await fetchGatewayMetricsFromPrometheus(
        config.prometheusUrl,
        metricsTimeoutMs,
      );
      reply.header("Cache-Control", "no-store");
      return metrics;
    } catch {
      return metricsUnavailableResponse(reply);
    }
  });

  app.get("/api/metrics/users", async (request, reply) => {
    if (!hasValidSession(request, oidcEnabled)) {
      reply.code(401);
      return { error: "Unauthorized", statusCode: 401 };
    }

    try {
      const metrics = await fetchUserMetricsFromPrometheus(
        config.prometheusUrl,
        metricsTimeoutMs,
      );
      reply.header("Cache-Control", "no-store");
      return metrics;
    } catch {
      return metricsUnavailableResponse(reply);
    }
  });
}
