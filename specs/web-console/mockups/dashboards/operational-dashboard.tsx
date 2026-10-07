import { Content, Label, PageSection, Title } from "@patternfly/react-core";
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

const Row = ({ label, value }: { label: string; value: string }) => (
  <div
    style={{ display: "flex", fontSize: 12, justifyContent: "space-between" }}
  >
    <span>{label}</span>
    <strong>{value}</strong>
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
            gridTemplateRows: "220px 260px",
          }}
        >
          <DashboardWidget
            title="My resource summary"
            style={{ gridColumn: "1 / span 2" }}
          >
            <div style={{ display: "grid", gap: 16 }}>
              <Row label="Gateways" value="12" />
              <Row label="Sandboxes" value="28" />
              <Row label="Healthy resources" value="35" />
              <Row label="Resources needing attention" value="5" />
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
              <Row label="OpenShell 2.1" value="18 gateways" />
              <Row label="OpenShell 2.0" value="15 gateways" />
              <Row label="OpenShell 1.9" value="7 gateways" />
              <Row label="Unknown release" value="2 gateways" />
              <Content component="small">
                Gateway counts grouped by the resolved release version.
              </Content>
            </div>
          </DashboardWidget>
          <DashboardWidget
            title="Recent activity"
            style={{ gridColumn: "1 / span 2", gridRow: "2" }}
          >
            <DashboardSparkline
              caption="Last 24 hours"
              data={[20, 24, 21, 27, 25, 30, 28, 33, 31, 36, 34, 39]}
            />
            <Row label="Last successful refresh" value="09:42 UTC" />
            <Label color="green" style={{ marginTop: 14 }}>
              All sources current
            </Label>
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
