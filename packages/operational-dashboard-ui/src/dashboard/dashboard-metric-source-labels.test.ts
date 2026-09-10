import { createIntl, createIntlCache } from "react-intl";
import { describe, expect, it } from "vitest";

import { messages } from "../messages";
import { formatFailedDashboardMetricSources } from "./dashboard-metric-source-labels";

const intlMessages = Object.fromEntries(
  Object.values(messages).map((message) => [
    message.id,
    message.defaultMessage,
  ]),
);
const intl = createIntl(
  { locale: "en", messages: intlMessages },
  createIntlCache(),
);

describe("formatFailedDashboardMetricSources", () => {
  it("lists human-readable source labels", () => {
    expect(
      formatFailedDashboardMetricSources(intl, [
        "gateway-metrics",
        "cluster-memory",
      ]),
    ).toBe("Unavailable sources: Gateway metrics, Cluster memory");
  });
});
