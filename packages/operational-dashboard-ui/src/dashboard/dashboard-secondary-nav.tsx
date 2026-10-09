import { Nav, NavItem, NavList } from "@patternfly/react-core";
import { useIntl } from "react-intl";

import { useDashboardUi } from "../dashboard-ui-provider";
import { messages } from "../messages";

export type DashboardSecondaryNavActive =
  | "operational"
  | "adoption"
  | "provisioning"
  | "inventory"
  | "reliability"
  | "usage"
  | "cost";

export interface DashboardSecondaryNavProps {
  active: DashboardSecondaryNavActive;
}

const items = [
  ["operational", "/dashboard", messages.dashboardNavOverview],
  ["adoption", "/dashboard/adoption", messages.dashboardNavAdoption],
  [
    "provisioning",
    "/dashboard/provisioning",
    messages.dashboardNavProvisioning,
  ],
  ["inventory", "/dashboard/inventory", messages.dashboardNavInventory],
  ["reliability", "/dashboard/reliability", messages.reliabilityNavReliability],
  ["usage", "/dashboard/usage", messages.dashboardNavUsage],
  ["cost", "/dashboard/cost", messages.dashboardNavCost],
] as const;

export function DashboardSecondaryNav({
  active,
}: Readonly<DashboardSecondaryNavProps>) {
  const intl = useIntl();
  const { navigation } = useDashboardUi();

  return (
    <Nav
      aria-label={intl.formatMessage(messages.reliabilityNavAriaLabel)}
      variant="horizontal-subnav"
    >
      <NavList>
        {items.map(([id, href, label]) => (
          <NavItem
            isActive={active === id}
            itemId={id}
            key={id}
            onClick={(event) => {
              event.preventDefault();
              void navigation.navigate(href);
            }}
            preventDefault
            to={href}
          >
            {intl.formatMessage(label)}
          </NavItem>
        ))}
      </NavList>
    </Nav>
  );
}
