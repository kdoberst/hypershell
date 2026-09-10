import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";

import { describe, expect, it } from "vitest";

import {
  queryPrometheusRange,
  rangeSamplesToDailyPoints,
} from "../src/prometheus-range-query.js";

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

describe("queryPrometheusRange", () => {
  it("maps matrix samples into timestamped values", async () => {
    const prometheus = await startPrometheusStub((request, response) => {
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      expect(url.pathname).toBe("/api/v1/query_range");
      response.setHeader("content-type", "application/json");
      response.end(
        JSON.stringify({
          status: "success",
          data: {
            result: [
              {
                metric: {},
                values: [
                  ["1704067200", "10"],
                  ["1704153600", "12.4"],
                ],
              },
            ],
          },
        }),
      );
    });

    const samples = await queryPrometheusRange(
      `http://127.0.0.1:${String(prometheus.port)}`,
      "sum(hypershell_gateways_total)",
      1704067200,
      1704153600,
      86400,
      5_000,
    );

    expect(samples).toEqual([
      { timestamp: 1704067200, value: 10 },
      { timestamp: 1704153600, value: 12.4 },
    ]);
    expect(rangeSamplesToDailyPoints(samples)).toEqual([
      { date: "2024-01-01", value: 10 },
      { date: "2024-01-02", value: 12 },
    ]);

    prometheus.close();
  });
});
