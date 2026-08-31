import { describe, expect, it } from "vitest";

import { gatewayMetricsFromPrometheus, userMetricsFromPrometheus } from "../src/metrics/prometheus.js";

describe("prometheus metrics parsing", () => {
  it("maps gateway phase samples into counts", () => {
    const payload = gatewayMetricsFromPrometheus({
      status: "success",
      data: {
        result: [
          { metric: { phase: "Running" }, value: [1_700_000_000, "5"] },
          { metric: { phase: "Failed" }, value: [1_700_000_000, "0"] },
        ],
      },
    });

    expect(payload.counts.Running).toBe(5);
    expect(payload.counts.Failed).toBe(0);
    expect(payload.counts.Provisioning).toBe(0);
    expect(payload.counts.Degraded).toBe(0);
  });

  it("maps registered user samples into a count", () => {
    const payload = userMetricsFromPrometheus({
      status: "success",
      data: {
        result: [{ value: [1_700_000_000, "12"] }],
      },
    });

    expect(payload.count).toBe(12);
  });

  it("zero-fills missing registered user samples", () => {
    const payload = userMetricsFromPrometheus({
      status: "success",
      data: {
        result: [],
      },
    });

    expect(payload.count).toBe(0);
  });
});
