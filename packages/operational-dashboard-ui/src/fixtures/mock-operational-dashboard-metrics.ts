import type { OperationalDashboardMetrics } from "../application/dashboard-types";
import { buildOperationalDashboardRefreshStatus } from "../dashboard/dashboard-data";

export const mockOperationalDashboardSourceNote =
  "Source metrics are currently mocked for initial dashboard layout and UX validation.";

export const mockOperationalDashboardMetrics: OperationalDashboardMetrics =
  Object.freeze({
    metrics: Object.freeze([
      Object.freeze({
        delta: "+14.8%",
        id: "signups",
        subtitle: "Last 30 days",
        title: "User signups",
        value: "1,284",
      }),
      Object.freeze({
        delta: "+6.2%",
        id: "active-users",
        subtitle: "Past 7 days",
        title: "Active users",
        trend: Object.freeze({
          label: "Active users trend",
          points: Object.freeze([
            Object.freeze({ label: "Day 1", value: 521 }),
            Object.freeze({ label: "Day 2", value: 544 }),
            Object.freeze({ label: "Day 3", value: 553 }),
            Object.freeze({ label: "Day 4", value: 578 }),
            Object.freeze({ label: "Day 5", value: 590 }),
            Object.freeze({ label: "Day 6", value: 601 }),
            Object.freeze({ label: "Day 7", value: 612 }),
          ]),
          xAxisLabel: "Day",
          yAxisLabel: "Users",
        }),
        value: "612",
      }),
      Object.freeze({
        delta: "+9",
        id: "provisioned-gateways",
        subtitle: "States: provisioning + active",
        title: "Provisioned gateways",
        trend: Object.freeze({
          label: "Gateway provisioning trend",
          points: Object.freeze([
            Object.freeze({ label: "Day 1", value: 82 }),
            Object.freeze({ label: "Day 2", value: 84 }),
            Object.freeze({ label: "Day 3", value: 85 }),
            Object.freeze({ label: "Day 4", value: 89 }),
            Object.freeze({ label: "Day 5", value: 90 }),
            Object.freeze({ label: "Day 6", value: 93 }),
            Object.freeze({ label: "Day 7", value: 97 }),
          ]),
          xAxisLabel: "Day",
          yAxisLabel: "Gateways",
        }),
        value: "97",
      }),
      Object.freeze({
        delta: "+21",
        id: "provisioned-sandboxes",
        subtitle: "States: creating + ready",
        title: "Provisioned sandboxes",
        trend: Object.freeze({
          label: "Sandbox provisioning trend",
          points: Object.freeze([
            Object.freeze({ label: "Day 1", value: 176 }),
            Object.freeze({ label: "Day 2", value: 182 }),
            Object.freeze({ label: "Day 3", value: 189 }),
            Object.freeze({ label: "Day 4", value: 194 }),
            Object.freeze({ label: "Day 5", value: 201 }),
            Object.freeze({ label: "Day 6", value: 207 }),
            Object.freeze({ label: "Day 7", value: 214 }),
          ]),
          xAxisLabel: "Day",
          yAxisLabel: "Sandboxes",
        }),
        value: "214",
      }),
    ]),
    refreshStatus: Object.freeze(
      buildOperationalDashboardRefreshStatus(
        new Date("2026-08-19T10:55:00.000Z"),
        mockOperationalDashboardSourceNote,
      ),
    ),
    signupTrend: Object.freeze([
      Object.freeze({ label: "Week 1", value: 201 }),
      Object.freeze({ label: "Week 2", value: 278 }),
      Object.freeze({ label: "Week 3", value: 332 }),
      Object.freeze({ label: "Week 4", value: 473 }),
    ]),
  });
