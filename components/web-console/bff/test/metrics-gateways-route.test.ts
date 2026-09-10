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

const testSessionSecret =
  "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

function prometheusVectorSample(
  samples: { labels: Record<string, string>; value: string }[],
) {
  return JSON.stringify({
    status: "success",
    data: {
      result: samples.map((sample) => ({
        metric: sample.labels,
        value: ["1704067200", sample.value],
      })),
    },
  });
}

describe("GET /api/metrics/gateways", () => {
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

  async function buildTestApp(prometheusUrl: string): Promise<FastifyInstance> {
    const config: ServerConfig = {
      apiOrigin,
      apiTimeoutMs: 5_000,
      host: "127.0.0.1",
      logLevel: "silent",
      nodeEnv: "test",
      port: 8080,
      prometheusQueryTimeoutMs: 10_000,
      prometheusUrl,
      sessionTtlSeconds: 28_800,
      staticRoot,
    };
    return buildApp(config);
  }

  async function startPrometheusStub(
    handler: (request: IncomingMessage, response: ServerResponse) => void,
  ): Promise<string> {
    prometheusServer = createServer(handler);
    await new Promise<void>((resolve) => {
      prometheusServer?.listen(0, "127.0.0.1", resolve);
    });
    const address = prometheusServer.address();
    if (address === null || typeof address === "string") {
      throw new Error("expected tcp listener address");
    }
    return `http://127.0.0.1:${String(address.port)}`;
  }

  it("returns gateway phase counts for dashboard administrators", async () => {
    const prometheusUrl = await startPrometheusStub((request, response) => {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      if (url.pathname !== "/api/v1/query") {
        response.statusCode = 404;
        response.end();
        return;
      }
      response.setHeader("content-type", "application/json");
      response.end(
        prometheusVectorSample([
          { labels: { phase: "Running" }, value: "3" },
          { labels: { phase: "Failed" }, value: "1" },
        ]),
      );
    });

    app = await buildTestApp(prometheusUrl);
    const response = await app.inject({
      method: "GET",
      url: "/api/metrics/gateways",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      counts: {
        Degraded: 0,
        Failed: 1,
        Pending: 0,
        Provisioning: 0,
        Running: 3,
      },
    });
  });
});
