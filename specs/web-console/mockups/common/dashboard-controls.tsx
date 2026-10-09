import {
  Button,
  Flex,
  FlexItem,
  FormSelect,
  FormSelectOption,
  Label,
  Nav,
  NavItem,
  NavList,
} from "@patternfly/react-core";
import { SyncAltIcon } from "@patternfly/react-icons";

const dashboards = [
  ["Overview", false],
  ["Adoption", true],
  ["Provisioning", true],
  ["Inventory", true],
  ["Reliability", true],
  ["Usage", false],
  ["Cost", true],
] as const;

export function DashboardPurpose({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "#f5f5f5",
        borderLeft: "4px solid #0066cc",
        fontSize: 13,
        padding: "12px 16px",
      }}
    >
      <strong>What this dashboard answers</strong>
      <div style={{ marginTop: 6 }}>{children}</div>
    </div>
  );
}

export function DashboardNavigation({
  current,
  isAdmin = true,
  showLayoutActions = true,
  updatedLabel,
}: {
  current: string;
  isAdmin?: boolean;
  showLayoutActions?: boolean;
  updatedLabel?: string;
}) {
  const routes: Record<string, string> = {
    Adoption: "/dashboard/adoption",
    Cost: "/dashboard/cost",
    Inventory: "/dashboard/inventory",
    Overview: "/dashboard",
    Provisioning: "/dashboard/provisioning",
    Reliability: "/dashboard/reliability",
    Usage: "/dashboard/usage",
  };

  return (
    <Flex
      alignItems={{ default: "alignItemsCenter" }}
      justifyContent={{ default: "justifyContentSpaceBetween" }}
      gap={{ default: "gapMd" }}
      style={{ flexWrap: "wrap" }}
    >
      <Nav aria-label="Dashboard" variant="horizontal">
        <NavList>
          {dashboards
            .filter(([, adminOnly]) => !adminOnly || isAdmin)
            .map(([dashboard]) => (
            <NavItem
              key={dashboard}
              component="a"
              href={routes[dashboard]}
              isActive={dashboard === current}
            >
              {dashboard}
            </NavItem>
            ))}
        </NavList>
      </Nav>
      <Flex
        alignItems={{ default: "alignItemsCenter" }}
        gap={{ default: "gapSm" }}
      >
        <FlexItem>
          <Button
            aria-label="Refresh dashboard metrics"
            icon={<SyncAltIcon />}
            title="Refresh dashboard metrics"
            variant="plain"
          />
        </FlexItem>
        {updatedLabel ? <FlexItem><Label color="blue">{updatedLabel}</Label></FlexItem> : null}
        {showLayoutActions ? <FlexItem><Button variant="link" onClick={() => undefined}>Reset to default layout</Button></FlexItem> : null}
        {showLayoutActions ? <FlexItem><Button variant="secondary" onClick={() => undefined}>Add widgets</Button></FlexItem> : null}
      </Flex>
    </Flex>
  );
}

export function DashboardFilters({
  dimensions = [],
  showRange = true,
}: {
  dimensions?: string[];
  showRange?: boolean;
}) {
  return (
    <Flex
      alignItems={{ default: "alignItemsCenter" }}
      gap={{ default: "gapSm" }}
      style={{ flexWrap: "wrap", margin: "14px 0 18px" }}
    >
      {showRange ? (
        <FlexItem>
          <FormSelect
            aria-label="Time range"
            ouiaId="time-range"
            style={{ minWidth: 130 }}
          >
            <FormSelectOption value="7" label="Last 7 days" />
            <FormSelectOption value="30" label="Last 30 days" />
            <FormSelectOption value="90" label="Last 90 days" />
          </FormSelect>
        </FlexItem>
      ) : null}
      {dimensions.map((dimension) => (
        <FlexItem key={dimension}>
          <FormSelect
            aria-label={dimension}
            ouiaId={`filter-${dimension.toLowerCase()}`}
            style={{ minWidth: 145 }}
          >
            <FormSelectOption value="all" label={`${dimension}: All`} />
            <FormSelectOption value="one" label={`${dimension}: Example`} />
          </FormSelect>
        </FlexItem>
      ))}
    </Flex>
  );
}
