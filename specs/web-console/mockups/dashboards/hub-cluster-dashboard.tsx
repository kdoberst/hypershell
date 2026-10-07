import { Content, PageSection, Title } from "@patternfly/react-core";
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

export function HubClusterDashboardPageSurface() {
  return (
    <>
      <PageSection data-page-region="header" hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">
            Provisioning dashboard
          </Title>
          <p>
            Monitor capacity, node health, and gateway provisioning on the
            HyperShell hub cluster.
          </p>
        </Content>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <DashboardNavigation current="Provisioning" />
        <DashboardPurpose>
          Is the hub cluster healthy enough to host HyperShell services and
          provision gateways? Review current utilization, node and pod health,
          and provisioning reliability.
        </DashboardPurpose>
        <DashboardFilters />
        <div
          style={{
            display: "grid",
            gap: 8,
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gridTemplateRows: "260px 280px",
          }}
        >
          <DashboardWidget
            adminOnly
            title="System summary"
            style={{ gridRow: "1 / span 2" }}
          >
            <div style={{ display: "grid", gap: 18 }}>
              <Row label="Managed clusters" value="8" />
              <Row label="Nodes" value="12" />
              <Row label="Pods" value="184" />
              <Row label="Gateways provisioned" value="42" />
              <Row label="Capacity consumed" value="74%" />
              <Content component="small">
                System-wide hub cluster metrics are visible to platform
                administrators.
              </Content>
            </div>
          </DashboardWidget>
          <DashboardWidget adminOnly title="Memory">
            <DashboardDonut
              label="Memory"
              value="68%"
              segments={[
                { label: "Used", value: 68, color: "#0066cc" },
                { label: "Available", value: 32, color: "#d2d2d2" },
              ]}
            />
            <DashboardSparkline
              caption="7-day used memory trend"
              data={[52, 55, 54, 59, 61, 64, 68]}
            />
          </DashboardWidget>
          <DashboardWidget adminOnly title="CPU">
            <DashboardDonut
              label="CPU"
              value="54%"
              segments={[
                { label: "Used", value: 54, color: "#6753ac" },
                { label: "Available", value: 46, color: "#d2d2d2" },
              ]}
            />
            <DashboardSparkline
              caption="7-day CPU trend"
              data={[48, 51, 49, 53, 50, 52, 54]}
            />
          </DashboardWidget>
          <DashboardWidget adminOnly title="Nodes">
            <DashboardDonut
              label="Nodes"
              value="11 / 12"
              segments={[
                { label: "Ready", value: 11, color: "#3e8635" },
                { label: "Not ready", value: 1, color: "#c9190b" },
              ]}
            />
          </DashboardWidget>
          <DashboardWidget adminOnly title="Pods">
            <DashboardDonut
              label="Pods"
              value="184"
              segments={[
                { label: "Running", value: 164, color: "#3e8635" },
                { label: "Pending", value: 8, color: "#f0ab00" },
                { label: "Failed", value: 4, color: "#c9190b" },
                { label: "Succeeded", value: 8, color: "#0066cc" },
              ]}
            />
          </DashboardWidget>
          <DashboardWidget adminOnly title="Provision time">
            <Row label="Average" value="5m 12s" />
            <Row label="P50" value="4m 48s" />
            <Row label="P95" value="12m 06s" />
            <DashboardSparkline
              caption="24-hour trend"
              data={[6, 5, 7, 6, 5, 5, 4, 5]}
            />
          </DashboardWidget>
          <DashboardWidget adminOnly title="Provision reliability">
            <Row label="Success rate (24h)" value="96.2%" />
            <Row label="Successful" value="52" />
            <Row label="Failed" value="2" />
            <DashboardSparkline
              caption="Hourly success rate"
              data={[94, 95, 97, 96, 98, 97, 96, 96]}
            />
          </DashboardWidget>
        </div>
      </PageSection>
    </>
  );
}

export function HubClusterDashboardMockup() {
  return (
    <MockupShell>
      <HubClusterDashboardPageSurface />
    </MockupShell>
  );
}
