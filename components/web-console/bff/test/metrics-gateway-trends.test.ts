import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";

import { describe, expect, it } from "vitest";

import {
  gatewayTotalTrendPromql,
  queryGatewayTrends,
} from "../src/metrics-gateway-trends.js";
import { gatewayActiveSandboxesPromql } from "../src/metrics-gateway-sandboxes.js";

async function startPrometheusStub(
  handler: (request: IncomingMessage, response: ServerResponse) => void,
): Promise<{ close: () => void; port: number }> {
  const server = createServer(handler);
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("expected tcp listener address");
  }
  return {
    close: () => server.close(),
    port: address.port,
  };
}

describe("queryGatewayTrends", () => {
  it("returns daily gateway and sandbox trend series", async () => {
    const prometheus = await startPrometheusStub((request, response) => {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      const query = url.searchParams.get("query") ?? "";
      response.setHeader("content-type", "application/json");

      const values =
        query === gatewayTotalTrendPromql
          ? [
              ["1704067200", "10"],
              ["1704153600", "12"],
            ]
          : query === gatewayActiveSandboxesPromql
            ? [
                ["1704067200", "1"],
                ["1704153600", "2"],
              ]
            : null;

      if (values === null) {
        response.statusCode = 404;
        response.end();
        return;
      }

      response.end(
        JSON.stringify({
          status: "success",
          data: {
            result: [
              {
                metric: {},
                values,
              },
            ],
          },
        }),
      );
    });

    const result = await queryGatewayTrends(
      `http://127.0.0.1:${String(prometheus.port)}`,
      5_000,
    );

    expect(result.gateway_total).toEqual([
      { date: "2024-01-01", value: 10 },
      { date: "2024-01-02", value: 12 },
    ]);
    expect(result.active_sandboxes).toEqual([
      { date: "2024-01-01", value: 1 },
      { date: "2024-01-02", value: 2 },
    ]);

    prometheus.close();
  });
});
