import { describe, expect, it } from "vitest";

import { dailyPointsToMetricTrend } from "./prometheus-metric-trend";

describe("dailyPointsToMetricTrend", () => {
  it("returns undefined when fewer than two points are available", () => {
    expect(
      dailyPointsToMetricTrend([{ date: "2026-08-01", value: 1 }]),
    ).toBeUndefined();
  });

  it("maps daily points into operational metric trend points", () => {
    expect(
      dailyPointsToMetricTrend([
        { date: "2026-08-01", value: 10 },
        { date: "2026-08-02", value: 12 },
      ]),
    ).toEqual({
      points: [
        { label: "2026-08-01", value: 10 },
        { label: "2026-08-02", value: 12 },
      ],
    });
  });
});
