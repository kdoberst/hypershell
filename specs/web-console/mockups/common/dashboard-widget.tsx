import {
  ChartArea,
  ChartDonut,
  ChartDonutUtilization,
  ChartGroup,
  ChartThemeColor,
} from "@patternfly/react-charts/victory";
import {
  Card,
  CardBody,
  Content,
  Divider,
  Label,
} from "@patternfly/react-core";
import { EllipsisVIcon, GripVerticalIcon } from "@patternfly/react-icons";

export function DashboardWidget({
  title,
  icon,
  children,
  style,
  adminOnly = false,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
  adminOnly?: boolean;
}) {
  return (
    <Card isFullHeight style={{ overflow: "hidden", ...style }}>
      <div
        style={{
          alignItems: "center",
          background: "#f0f0f0",
          borderBottom: "1px solid #d2d2d2",
          boxSizing: "border-box",
          display: "flex",
          flex: "0 0 40px",
          height: 40,
          justifyContent: "space-between",
          minHeight: 40,
          padding: "0 14px",
        }}
      >
        <span style={{ alignItems: "center", display: "flex", gap: 8 }}>
          {icon}
          <Content
            style={{
              fontSize: 13,
              fontWeight: 600,
              lineHeight: "40px",
              margin: 0,
            }}
          >
            {title}
          </Content>
          {adminOnly ? (
            <Label isCompact color="orange">
              System
            </Label>
          ) : null}
        </span>
        <span style={{ display: "flex", gap: 14 }}>
          <EllipsisVIcon />
          <GripVerticalIcon />
        </span>
      </div>
      <CardBody style={{ boxSizing: "border-box", padding: 16 }}>
        {children}
      </CardBody>
    </Card>
  );
}
export function DashboardSparkline({
  caption = "Last 7 days",
  data = [22, 28, 32, 36, 42, 48, 51, 58, 64, 70, 76, 84],
}: {
  caption?: string;
  data?: number[];
}) {
  return (
    <div style={{ width: "100%" }}>
      <ChartGroup
        ariaTitle="Trend"
        height={56}
        padding={{ bottom: 1, left: 2, right: 2, top: 1 }}
        themeColor={ChartThemeColor.blue}
        width={300}
      >
        <ChartArea data={data.map((y, x) => ({ x, y }))} />
      </ChartGroup>
      <small style={{ display: "block", textAlign: "center" }}>{caption}</small>
    </div>
  );
}
export function DashboardDonut({
  value,
  label,
  color = "#3e8635",
  segments,
}: {
  value: string;
  label: string;
  color?: string;
  segments?: Array<{ label: string; value: number; color: string }>;
}) {
  const data = segments ?? [{ label, value: 75, color }];
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        justifyContent: "center",
        padding: "8px 0 12px",
      }}
    >
      <ChartDonut
        ariaTitle={label}
        colorScale={data.map((segment) => segment.color)}
        data={data.map((segment) => ({ x: segment.label, y: segment.value }))}
        height={130}
        labels={({ datum }) => `${datum.x}: ${datum.y}`}
        legendData={data.map((segment) => ({
          name: `${segment.label}: ${segment.value}`,
        }))}
        legendOrientation="vertical"
        legendPosition="right"
        padding={{ bottom: 10, left: 10, right: 100, top: 10 }}
        subTitle={label}
        subTitlePosition="bottom"
        title={value}
        width={300}
      />
    </div>
  );
}
export function DashboardUtilization({
  value,
  total,
  unit,
  color = "#b6380b",
}: {
  value: number;
  total: number;
  unit: string;
  color?: string;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        display: "flex",
        gap: 14,
        justifyContent: "center",
        padding: "14px 0",
      }}
    >
      <ChartDonutUtilization
        ariaTitle={`${value} ${unit} of ${total} ${unit}`}
        data={{ x: unit, y: Math.round((value / total) * 100) }}
        height={100}
        labels={() => `${Math.round((value / total) * 100)}%`}
        padding={8}
        thresholds={[{ value: 60 }, { value: 90 }]}
        width={100}
      />
      <div>
        <strong style={{ display: "block", fontSize: 16 }}>
          {value} {unit}
        </strong>
        <small>
          of {total} {unit}
        </small>
      </div>
    </div>
  );
}
export function WidgetDivider() {
  return <Divider />;
}
