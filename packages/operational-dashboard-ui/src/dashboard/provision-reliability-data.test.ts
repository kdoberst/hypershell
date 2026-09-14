import { describe, expect, it } from "vitest";

import type { OperationalMetric } from "../application/dashboard-types";
import {
  getProvisionReliabilityStatusLevel,
  getProvisionReliabilitySummaryTermMessage,
  getProvisionReliabilityWindowCaptionMessage,
  getProvisionSuccessColor,
  parseProvisionReliabilityStats,
} from "./provision-reliability-data";
import { messages } from "../messages";
import { STATUS_DONUT_COLORS } from "./status-donut-colors";

const provisionReliabilityMetric: OperationalMetric = {
  id: "provision-reliability",
  provisionOutcomes: {
    failureCount24h: "1",
    successCount24h: "9",
    successRatePercent: "90.0",
  },
  value: "90.0",
};

describe("provision reliability data", () => {
  it("parses provision outcome stats from the metric", () => {
    expect(parseProvisionReliabilityStats(provisionReliabilityMetric)).toEqual({
      failureCount: 1,
      successCount: 9,
      successRatePercent: 90,
    });
  });

  it("maps success-rate thresholds to status levels", () => {
    expect(getProvisionReliabilityStatusLevel(99)).toBe("healthy");
    expect(getProvisionReliabilityStatusLevel(98.9)).toBe("warning");
    expect(getProvisionReliabilityStatusLevel(95)).toBe("warning");
    expect(getProvisionReliabilityStatusLevel(94.9)).toBe("danger");
  });

  it("colors the success slice by threshold", () => {
    expect(getProvisionSuccessColor(99)).toBe(STATUS_DONUT_COLORS.healthy);
    expect(getProvisionSuccessColor(97)).toBe(STATUS_DONUT_COLORS.degraded);
    expect(getProvisionSuccessColor(90)).toBe(STATUS_DONUT_COLORS.failed);
  });

  it("selects lifetime labels when the lifetime fallback window is active", () => {
    expect(
      getProvisionReliabilityWindowCaptionMessage("duration_lifetime"),
    ).toBe(messages.provisionReliabilityLifetimeSuccessCount);
    expect(getProvisionReliabilitySummaryTermMessage("duration_lifetime")).toBe(
      messages.provisionSuccessRateLifetime,
    );
  });

  it("defaults to 24-hour labels for outcome and duration 24h windows", () => {
    expect(getProvisionReliabilityWindowCaptionMessage("outcomes_24h")).toBe(
      messages.provisionReliabilityLast24Hours,
    );
    expect(getProvisionReliabilityWindowCaptionMessage("duration_24h")).toBe(
      messages.provisionReliabilityLast24Hours,
    );
    expect(getProvisionReliabilitySummaryTermMessage(undefined)).toBe(
      messages.provisionSuccessRate24h,
    );
  });
});
