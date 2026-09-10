import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import type { ServerConfig } from "../src/config.js";

function prometheusScalarSample(value: string) {
  return JSON.stringify({
    status: "success",
    data: {
      result: [
        {
          metric: {},
          value: ["1704067200", value],
        },
      ],
    },
  });
}

describe("GET /api/metrics/platform-inventory", () => {
  let app: FastifyInstance;
  let apiServer: ReturnType<typeof createServer>;
  let prometheusServer: ReturnType<typeof createServer> | undefined;
  let staticRoot = "";
  let apiOrigin = "";

  beforeEach(async () => {
    apiServer = createServer((_request, response) => {
      response.setHeader("content-type", "application/json");
      response.end('{"kind":"GatewayList","items":[]}');
    });
    await new Promise<void>((resolve) => {
      apiServer.listen(0, "127.0.0.1", resolve);
    });
    const apiAddress = apiServer.address();
    if (apiAddress === null || typeof apiAddress === "string") {
      throw new Error("expected tcp listener address");
    }
    apiOrigin = `http://127.0.0.1:${String(apiAddress.port)}`;

    staticRoot = await mkdtemp(path.join(tmpdir(), "hypershell-web-console-"));
    await mkdir(path.join(staticRoot, "assets"));
    await writeFile(
      path.join(staticRoot, "index.html"),
      "<!doctype html><html><body><main>App</main></body></html>",
    );
  });

  afterEach(async () => {
    await app.close();
    await new Promise<void>((resolve, reject) => {
      apiServer.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
    if (prometheusServer !== undefined) {
      await new Promise<void>((resolve, reject) => {
        prometheusServer?.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
      prometheusServer = undefined;
    }
  });

  it("returns managed cluster and database inventory for dashboard administrators", async () => {
    prometheusServer = createServer((request, response) => {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      const query = url.searchParams.get("query") ?? "";
      response.setHeader("content-type", "application/json");

      if (query === "hypershell_managed_clusters_total") {
        response.end(prometheusScalarSample("2"));
        return;
      }
      if (query === "hypershell_managed_clusters_created_last_30_days_total") {
        response.end(prometheusScalarSample("1"));
        return;
      }
      if (query === "hypershell_managed_databases_total") {
        response.end(prometheusScalarSample("1"));
        return;
      }
      if (query === "hypershell_managed_clusters_inventory_total") {
        response.end(
          JSON.stringify({
            status: "success",
            data: {
              result: [
                {
                  metric: {
                    provider: "aws",
                    region: "us-east-1",
                    status: "Ready",
                  },
                  value: ["1704067200", "2"],
                },
              ],
            },
          }),
        );
        return;
      }
      if (query === "hypershell_managed_databases_inventory_total") {
        response.end(
          JSON.stringify({
            status: "success",
            data: {
              result: [
                {
                  metric: { status: "Ready" },
                  value: ["1704067200", "1"],
                },
              ],
            },
          }),
        );
        return;
      }

      response.statusCode = 404;
      response.end();
    });
    await new Promise<void>((resolve) => {
      prometheusServer?.listen(0, "127.0.0.1", resolve);
    });
    const address = prometheusServer?.address();
    if (address === null || typeof address === "string") {
      throw new Error("expected tcp listener address");
    }

    const config: ServerConfig = {
      apiOrigin,
      apiTimeoutMs: 5_000,
      host: "127.0.0.1",
      logLevel: "silent",
      nodeEnv: "test",
      port: 8080,
      prometheusQueryTimeoutMs: 10_000,
      prometheusUrl: `http://127.0.0.1:${String(address.port)}`,
      sessionTtlSeconds: 28_800,
      staticRoot,
    };
    app = await buildApp(config);

    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/platform-inventory",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      managed_clusters: {
        by_provider: { aws: 2 },
        by_region: { "us-east-1 (aws)": 2 },
        by_status: { Ready: 2 },
        created_last_30_days: 1,
        total: 2,
      },
      managed_databases: {
        by_status: { Ready: 1 },
        total: 1,
      },
    });
  });
});
