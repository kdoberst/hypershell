import type {
  DashboardControlPlane,
  DashboardInvocationContext,
} from "@openshift-online/hypershell-operational-dashboard-ui";
import {
  buildOperationalDashboardRefreshStatus,
  mockOperationalDashboardMetrics,
  mockOperationalDashboardSourceNote,
} from "@openshift-online/hypershell-operational-dashboard-ui";

export function createMockDashboardControlPlane(): DashboardControlPlane {
  return {
    getOperationalMetrics(context: DashboardInvocationContext) {
      context.signal?.throwIfAborted();

      return Promise.resolve({
        ...mockOperationalDashboardMetrics,
        refreshStatus: buildOperationalDashboardRefreshStatus(
          new Date(),
          mockOperationalDashboardSourceNote,
        ),
      });
    },
  };
}
