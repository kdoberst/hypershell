import { useMemo } from "react";
import { useIntl } from "react-intl";

import type { OperationalMetric } from "../application/dashboard-types";
import { DashboardFlatDataPanel } from "./dashboard-flat-data-panel";
import { buildGatewayReleaseListEntries } from "./gateway-release-distribution-data";
import { inventoryDimensionLabel } from "./inventory-dimension-donut-data";
import { formatOperationalMetricDisplayValue } from "./operational-metric-display";
import { messages } from "../messages";

export function GatewayReleasesChart({
  metric,
}: Readonly<{ metric: OperationalMetric }>) {
  const intl = useIntl();
  const entries = useMemo(
    () => buildGatewayReleaseListEntries(metric.releaseDistribution),
    [metric.releaseDistribution],
  );

  if (entries.length === 0) {
    return null;
  }

  return (
    <DashboardFlatDataPanel
      ariaLabel={intl.formatMessage(messages.gatewayReleasesSummaryAriaLabel)}
      rows={entries.map((entry) => ({
        key: entry.label,
        term: inventoryDimensionLabel(intl, entry.label),
        description: formatOperationalMetricDisplayValue(
          String(entry.count),
          intl,
        ),
      }))}
    />
  );
}
