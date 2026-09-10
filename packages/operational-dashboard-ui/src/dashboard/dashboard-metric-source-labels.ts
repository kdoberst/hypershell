import type { IntlShape } from "react-intl";

import type { DashboardMetricSourceId } from "./dashboard-metric-sources";
import { messages } from "../messages";

export function formatDashboardMetricSourceLabel(
  intl: IntlShape,
  sourceId: DashboardMetricSourceId,
): string {
  switch (sourceId) {
    case "gateway-metrics":
      return intl.formatMessage(messages.metricSourceGatewayMetrics);
    case "registered-users":
      return intl.formatMessage(messages.metricSourceRegisteredUsers);
    case "platform-inventory":
      return intl.formatMessage(messages.metricSourcePlatformInventory);
    case "cluster-memory":
      return intl.formatMessage(messages.metricSourceClusterMemory);
    case "cluster-cpu":
      return intl.formatMessage(messages.metricSourceClusterCpu);
    case "cluster-pods":
      return intl.formatMessage(messages.metricSourceClusterPods);
    case "cluster-nodes":
      return intl.formatMessage(messages.metricSourceClusterNodes);
  }
}

export function formatFailedDashboardMetricSources(
  intl: IntlShape,
  failedSources: readonly DashboardMetricSourceId[],
): string {
  const labels = failedSources.map((sourceId) =>
    formatDashboardMetricSourceLabel(intl, sourceId),
  );
  return intl.formatMessage(messages.partialLoadWarningFailedSources, {
    sources: labels.join(", "),
  });
}
