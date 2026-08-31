import { createServer, type Server } from "node:http";

import Fastify, { type FastifyInstance } from "fastify";

import type { ServerConfig } from "../src/config.js";
import { registerMetricsRoutes } from "../src/metrics/routes.js";

function metricsConfig(prometheusUrl: string): ServerConfig {
  return {
    apiOrigin: "http://127.0.0.1:8000",
    apiTimeoutMs: 5000,
    host: "127.0.0.1",
    logLevel: "silent",
    nodeEnv: "test",
    port: 8080,
    prometheusUrl,
    sessionTtlSeconds: 28_800,
    staticRoot: "/tmp",
  };
}

describe("metrics routes", () => {
  let prometheusServer: Server;
  let prometheusPort: number;
  let prometheusResponse: unknown;
  let prometheusStatus: number;
  let prometheusQuery: string | undefined;
  let app: FastifyInstance;

  beforeEach(async () => {
    prometheusStatus = 200;
    prometheusResponse = {
      status: "success",
      data: {
        result: [{ value: [1_700_000_000, "12"] }],
      },
    };
    prometheusQuery = undefined;

    prometheusServer = createServer((request, response) => {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      prometheusQuery = url.searchParams.get("query") ?? undefined;
      response.statusCode = prometheusStatus;
      response.setHeader("content-type", "application/json");
      response.end(JSON.stringify(prometheusResponse));
    });

    await new Promise<void>((resolve) => {
      prometheusServer.listen(0, "127.0.0.1", () => {
        resolve();
      });
    });
    const address = prometheusServer.address();
    if (address === null || typeof address === "string") {
      throw new Error("Expected the Prometheus mock server to use a TCP address");
    }
    prometheusPort = address.port;

    app = Fastify({ logger: false });
    registerMetricsRoutes(
      app,
      metricsConfig(`http://127.0.0.1:${String(prometheusPort)}`),
    );
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    await new Promise<void>((resolve, reject) => {
      prometheusServer.close((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  });

  it("proxies registered user metrics from Prometheus", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/users",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ count: 12 });
    expect(prometheusQuery).toBe("hypershell_users_registered_total");
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("zero-fills missing registered user samples", async () => {
    prometheusResponse = { status: "success", data: { result: [] } };

    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/users",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ count: 0 });
  });

  it("returns 502 when Prometheus is unavailable", async () => {
    prometheusStatus = 500;
    prometheusResponse = { status: "error" };

    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/users",
    });

    expect(response.statusCode).toBe(502);
    expect(response.json()).toEqual({
      error: "Metrics unavailable",
      statusCode: 502,
    });
  });

  it("returns 502 when Prometheus reports a non-success query status", async () => {
    prometheusResponse = { status: "error" };

    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/users",
    });

    expect(response.statusCode).toBe(502);
    expect(response.json()).toEqual({
      error: "Metrics unavailable",
      statusCode: 502,
    });
  });
});
