import { Content, PageSection, Title } from "@patternfly/react-core";
import { TrendUpIcon } from "@patternfly/react-icons";
import { MockupShell } from "../shell/mockup-template";
import {
  DashboardSparkline,
  DashboardWidget,
} from "../common/dashboard-widget";
import {
  DashboardFilters,
  DashboardNavigation,
  DashboardPurpose,
} from "../common/dashboard-controls";

const textStyle = { fontSize: 11 };
function SummaryRow({
  label,
  value,
  trend = false,
}: {
  label: string;
  value: string;
  trend?: boolean;
}) {
  return (
    <div
      style={{ display: "flex", fontSize: 11, justifyContent: "space-between" }}
    >
      <strong>{label}</strong>
      <span>
        {value} {trend ? <TrendUpIcon color="#3e8635" /> : null}
      </span>
    </div>
  );
}
function ReliabilitySummary() {
  return (
    <DashboardWidget adminOnly title="Reliability summary">
      <div
        style={{
          display: "grid",
          gap: 8,
          gridTemplateColumns: "1fr 1fr",
          maxWidth: 760,
        }}
      >
        <div style={{ display: "grid", gap: 12 }}>
          <SummaryRow label="Request rate" value="12.500 requests/sec" trend />
          <SummaryRow label="Error rate" value="1.250 %" trend />
          <SummaryRow label="Median latency" value="0.084 sec" trend />
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <SummaryRow label="Reconciliation failures" value="23 failures" />
          <SummaryRow label="Reconciliation retries" value="16 retries" />
          <SummaryRow
            label="Reconciliation successes"
            value="307 successes"
            trend
          />
          <SummaryRow label="Reconciliation lag" value="0.047 sec" />
          <SummaryRow label="Stale resource status" value="22 count" trend />
        </div>
      </div>
    </DashboardWidget>
  );
}
function MetricWidget({
  title,
  value,
  description,
  children,
}: {
  title: string;
  value: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <DashboardWidget adminOnly title={title}>
      <div style={{ textAlign: "center" }}>
        <Title headingLevel="h3" size="md">
          {value}
        </Title>
        <Content component="small">(last 5 minutes)</Content>
      </div>
      {children ?? <DashboardSparkline caption="Last 24 hours" />}
      <Content
        component="small"
        style={{ display: "block", marginTop: 8, ...textStyle }}
      >
        {description}
      </Content>
    </DashboardWidget>
  );
}
function ReconciliationFailures() {
  return (
    <DashboardWidget adminOnly title="Reconciliation failures">
      <div
        style={{
          display: "grid",
          gap: 10,
          gridTemplateColumns: "1fr 1fr",
          ...textStyle,
        }}
      >
        <strong>Invalid Config</strong>
        <span>Missing Prerequisite &nbsp; 8</span>
        <strong>Identity Invalid</strong>
        <span>3</span>
      </div>
      <DashboardSparkline
        caption="Last 24 hours"
        data={[2, 8, 3, 11, 4, 8, 2, 5, 3, 7, 4, 6]}
      />
      <Content component="small" style={textStyle}>
        The current value is the number of failed reconciliation attempts during
        the last 24 hours.
      </Content>
    </DashboardWidget>
  );
}
function ReconciliationRetries() {
  return (
    <DashboardWidget adminOnly title="Reconciliation retries">
      <div style={{ textAlign: "center" }}>
        <Title headingLevel="h3" size="md">
          16 retries
        </Title>
        <Content component="small">(last 24 hours)</Content>
      </div>
      <div
        style={{
          display: "grid",
          gap: 8,
          gridTemplateColumns: "1fr 1fr",
          marginTop: 18,
          ...textStyle,
        }}
      >
        <strong>K8s Conflict</strong>
        <span>Grpc Unavailable &nbsp; 5</span>
        <strong>Keycloak Transient</strong>
        <span>Dependency Not Ready &nbsp; 2</span>
      </div>
      <DashboardSparkline
        caption="Last 24 hours"
        data={[1, 5, 2, 4, 1, 3, 2, 6, 2, 4]}
      />
    </DashboardWidget>
  );
}
export function ReliabilityDashboardPageSurface() {
  return (
    <>
      <PageSection data-page-region="header" hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">
            Reliability
          </Title>
          <p>
            API request rate, 5xx error rate, and median latency with 24-hour
            trends. Metrics refresh every 15 minutes.
          </p>
        </Content>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <div style={{ display: "grid", gap: 8, minHeight: "1000px" }}>
          <DashboardNavigation current="Reliability" />
          <DashboardPurpose>
            This dashboard answers: Is the platform serving requests reliably?
            Are reconciliations failing, retrying, or falling behind? Are there
            incidents or alerts requiring investigation? These platform-wide
            operational signals are for system admins; production views should
            scope them to permitted fleets where supported.
          </DashboardPurpose>
          <DashboardFilters dimensions={["Provider", "Region"]} />
          <ReliabilitySummary />
          <div
            style={{
              display: "grid",
              gap: 8,
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            }}
          >
            <MetricWidget
              title="API request rate"
              value="12.500 requests/sec"
              description="The current API request rate is the average number of requests per second over the last 5 minutes. Each trend point is an hourly sample from the previous 24 hours."
            />
            <MetricWidget
              title="API error rate"
              value="1.250 %"
              description="The current API error rate is the percentage of API requests that returned an HTTP 5xx response over the last 5 minutes."
            />
            <MetricWidget
              title="API latency"
              value="0.084 sec"
              description="The current API latency is the median response time for API requests over the last 5 minutes."
            />
            <ReconciliationFailures />
            <ReconciliationRetries />
            <MetricWidget
              title="Reconciliation lag"
              value="0.047 sec"
              description="The current reconciliation lag is the median time, in seconds, from when a reconciliation becomes eligible to when it completes."
            />
            <MetricWidget
              title="Stale resource status"
              value="22 count"
              description="The current value is the number of resources whose observed status has not caught up with their desired state."
            />
          </div>
        </div>
      </PageSection>
    </>
  );
}

export function ReliabilityDashboardMockup() {
  return (
    <MockupShell>
      <ReliabilityDashboardPageSurface />
    </MockupShell>
  );
}
