import { Content, PageSection, Title } from "@patternfly/react-core";
import {
  ExclamationCircleIcon,
  TrendUpIcon,
} from "@patternfly/react-icons";
import {
  DashboardFilters,
  DashboardNavigation,
  DashboardPurpose,
} from "../common/dashboard-controls";
import {
  DashboardDonut,
  DashboardSparkline,
  DashboardWidget,
} from "../common/dashboard-widget";
import { MockupShell } from "../shell/mockup-template";

const Row = ({
  label,
  value,
  trend,
  danger,
}: {
  label: string;
  value: string;
  trend?: boolean;
  danger?: boolean;
}) => (
  <div
    style={{ display: "flex", fontSize: 12, justifyContent: "space-between" }}
  >
    <span>{label}</span>
    <strong
      style={{ display: "flex", justifyContent: "flex-end", width: 110 }}
    >
      <span style={{ width: 20 }}>
        {trend ? <TrendUpIcon color="#3e8635" /> : null}
        {danger ? <ExclamationCircleIcon color="#c9190b" /> : null}
      </span>
      <span style={{ textAlign: "right", whiteSpace: "nowrap", width: 80 }}>
        {value}
      </span>
    </strong>
  </div>
);

export function OperationalDashboardPageSurface() {
  return (
    <>
      <PageSection data-page-region="header" hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">
            Operational overview
          </Title>
          <p>
            A compact landing page for the current state of the resources you
            are allowed to operate.
          </p>
        </Content>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <DashboardNavigation current="Overview" />
        <DashboardPurpose>
          What needs attention right now? Are my gateways and sandboxes healthy?
          Did provisioning or capacity change enough to investigate? Use
          Adoption, Provisioning, Inventory, Reliability, Usage, and Cost for
          the detailed answer.
        </DashboardPurpose>
        <DashboardFilters />
        <div
          style={{
            display: "grid",
            gap: 8,
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gridTemplateRows: "220px 260px 220px",
          }}
        >
          <DashboardWidget
            title="My resource summary"
            style={{ gridColumn: "1 / span 2" }}
          >
            <div style={{ display: "grid", gap: 16 }}>
              <Row label="Gateways" value="12" trend />
              <Row label="Sandboxes" value="28" trend />
              <Row label="Healthy resources" value="35" />
              <Row label="Resources needing attention" value="10" danger />
              <Content component="small">
                Counts respect your fleet and environment access.
              </Content>
            </div>
          </DashboardWidget>
          <DashboardWidget title="Gateway status">
            <DashboardDonut
              label="Gateways"
              value="12"
              segments={[
                { label: "Healthy", value: 9, color: "#63993d" },
                { label: "Provisioning", value: 1, color: "#0066cc" },
                { label: "Degraded", value: 1, color: "#f0ab00" },
                { label: "Failed", value: 1, color: "#c9190b" },
              ]}
            />
          </DashboardWidget>
          <DashboardWidget title="Sandbox status">
            <DashboardDonut
              label="Sandboxes"
              value="28"
              segments={[
                { label: "Active", value: 20, color: "#63993d" },
                { label: "Expiring", value: 4, color: "#f0ab00" },
                { label: "Idle", value: 3, color: "#0066cc" },
                { label: "Orphaned", value: 1, color: "#c9190b" },
              ]}
            />
          </DashboardWidget>
          <DashboardWidget
            title="Gateway releases"
            style={{ gridColumn: "4", gridRow: "2" }}
          >
            <div style={{ display: "grid", gap: 14 }}>
              <Row label="OpenShell 2.1" value="18" />
              <Row label="OpenShell 2.0" value="15" />
              <Row label="OpenShell 1.9" value="7" />
              <Row label="Unknown release" value="2" />
              <Content component="small">
                Gateway counts grouped by the resolved release version.
              </Content>
            </div>
          </DashboardWidget>
          <DashboardWidget
            title="Active sandboxes"
            style={{ gridColumn: "1 / span 2", gridRow: "2" }}
          >
            <DashboardSparkline
              caption="Last 7 days"
              data={[20, 24, 21, 27, 25, 30, 28]}
            />
            <Row label="Last successful refresh" value="09:42 UTC" />
          </DashboardWidget>
          <DashboardWidget
            title="Provisioning snapshot"
            style={{ gridColumn: "3", gridRow: "2" }}
          >
            <Row label="Success rate (24h)" value="96.2%" />
            <Row label="Median time to ready" value="4m 48s" />
            <Row label="In progress" value="2 gateways" />
            <Content
              component="small"
              style={{ display: "block", marginTop: 20 }}
            >
              Open Provisioning for failure reasons and time-to-ready trends.
            </Content>
          </DashboardWidget>
          <DashboardWidget
            title="Attention required"
            style={{ gridColumn: "1 / span 2", gridRow: "3" }}
          >
            <div style={{ display: "grid", gap: 12 }}>
              <Row label="Failed gateways" value="1" />
              <Row label="Degraded gateways" value="1" />
              <Row label="Expiring sandboxes" value="4" />
              <Row label="Idle or orphaned sandboxes" value="4" />
              <Content component="small">
                Counts are grouped by attention type. Open the resource lists
                for details.
              </Content>
            </div>
          </DashboardWidget>
        </div>
      </PageSection>
    </>
  );
}

export function OperationalDashboardMockup() {
  return (
    <MockupShell>
      <OperationalDashboardPageSurface />
    </MockupShell>
  );
}
