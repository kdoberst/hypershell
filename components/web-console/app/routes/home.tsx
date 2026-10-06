import { OperationalDashboardPage } from "@openshift-online/hypershell-operational-dashboard-ui";

import { RequireDashboardAdmin } from "../features/dashboard/require-dashboard-admin";
import { isDashboardHost } from "../lib/dashboard-host";
import { createPageMeta } from "../lib/page-meta";
import { HomePageContainer } from "../features/home/home-page";

// HomePageContainer composes the real gatewayOperations, dashboardOperations,
// and sessionGateway sources for this route.

export const meta = createPageMeta(
  "app.nav.gateways",
  "app.page.gateways.description",
);

export default function HomeRoute() {
  if (isDashboardHost(globalThis.location.hostname)) {
    return (
      <RequireDashboardAdmin>
        <OperationalDashboardPage />
      </RequireDashboardAdmin>
    );
  }
  return <HomePageContainer />;
}
