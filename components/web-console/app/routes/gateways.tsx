import { GatewaysPage } from "@openshift-online/hypershell-gateway-management-ui";

import { createPageMeta } from "../lib/page-meta";

export const meta = createPageMeta(
  "app.nav.gateways",
  "app.page.gateways.description",
);

export default function GatewaysRoute() {
  return <GatewaysPage />;
}
