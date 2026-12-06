import "@patternfly/react-core/dist/styles/base.css";

import { IntlProvider } from "react-intl";

import type { PolicyEnforcementMode } from "../common/policy-rules";
import { MockupShell } from "../shell/mockup-template";
import {
  type AccessTypeFilter,
  GatewayDetailContent,
  type GatewayDetailAttention,
  type GatewayDetailModal,
  type GatewayDetailTab,
} from "./gateway-detail";

/* Full-shell design-review wrapper for the gateway detail mockup. */
export function GatewayDetailMockup({
  accessTypeFilter,
  activeTab,
  attention,
  createdByServiceAccount,
  isProvisioning,
  modal,
  policyDrawer,
  policyMode,
  workspaceFilter,
}: {
  accessTypeFilter?: AccessTypeFilter;
  activeTab?: GatewayDetailTab;
  attention?: GatewayDetailAttention;
  createdByServiceAccount?: boolean;
  isProvisioning?: boolean;
  modal?: GatewayDetailModal;
  policyDrawer?: string;
  policyMode?: PolicyEnforcementMode;
  workspaceFilter?: string;
}) {
  return (
    <MockupShell activeSection="gateways">
      <IntlProvider locale="en">
        <GatewayDetailContent
          accessTypeFilter={accessTypeFilter}
          activeTab={activeTab}
          attention={attention}
          createdByServiceAccount={createdByServiceAccount}
          isProvisioning={isProvisioning}
          modal={modal}
          policyDrawer={policyDrawer}
          policyMode={policyMode}
          workspaceFilter={workspaceFilter}
        />
      </IntlProvider>
    </MockupShell>
  );
}
