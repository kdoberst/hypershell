import {
  Alert,
  Bullseye,
  Card,
  CardBody,
  Content,
  EmptyState,
  EmptyStateBody,
  EmptyStateVariant,
  PageSection,
  Spinner,
  Flex,
  FlexItem,
  Split,
  SplitItem,
  Stack,
  StackItem,
  Title,
} from "@patternfly/react-core";
import {
  ClockIcon,
  ClusterIcon,
  CubesIcon,
  UserIcon,
  UsersIcon,
} from "@patternfly/react-icons";
import {
  GridLayout,
  type ExtendedTemplateConfig,
  type Variants,
  type WidgetMapping,
} from "@patternfly/widgetized-dashboard";
import "@patternfly/widgetized-dashboard/dist/esm/styles.css";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  OperationalDashboardMetrics,
  OperationalDashboardRefreshStatus,
  OperationalMetric,
  SignupTrendPoint,
} from "../application/dashboard-types";
import {
  buildOperationalDashboardRefreshStatus,
  operationalDashboardMetricsQueryKey,
  operationalDashboardRefreshPollMilliseconds,
  operationalDashboardStaleMilliseconds,
} from "../dashboard/dashboard-data";
import { defaultDashboardLayoutTemplate } from "../dashboard/dashboard-layout-template";
import { TrendSparklineChart } from "../dashboard/trend-sparkline-chart";
import { useDashboardUi } from "../dashboard-ui-provider";
import { ResourceRefreshButton } from "../shared/resource-refresh-button";
import "./operational-dashboard-page.css";

const template = defaultDashboardLayoutTemplate;
const OPERATIONAL_DASHBOARD_BODY_CLASS = "hypershell-operational-dashboard";
const REMOVE_WIDGET_MENU_SELECTOR = '[data-ouia-component-id="remove-widget"]';

function hideRemoveWidgetMenuItems(root: ParentNode) {
  root
    .querySelectorAll<HTMLElement>(REMOVE_WIDGET_MENU_SELECTOR)
    .forEach((node) => {
      node.hidden = true;
      node.style.display = "none";
    });

  root
    .querySelectorAll<HTMLElement>(".pf-v6-c-menu__list-item")
    .forEach((node) => {
      const label = node.querySelector(".pf-v6-c-menu__item-text");
      if (label === null) {
        return;
      }

      if (label.textContent.trim() === "Remove") {
        node.hidden = true;
        node.style.display = "none";
      }
    });
}

const LAYOUT_STORAGE_KEY = "hypershell.operational-dashboard.layout.v2";
const REFRESH_DASHBOARD_ARIA_LABEL = "Refresh dashboard metrics";
const CUSTOM_COLUMNS: Record<Variants, number> = {
  xl: 4,
  lg: 3,
  md: 3,
  sm: 1,
};

function preservesRequiredWidgets(
  nextTemplate: ExtendedTemplateConfig,
): boolean {
  for (const variant of Object.keys(template) as Variants[]) {
    const requiredIds = new Set(template[variant].map((item) => item.i));

    for (const id of requiredIds) {
      if (!nextTemplate[variant].some((item) => item.i === id)) {
        return false;
      }
    }
  }

  return true;
}

function restoreRequiredWidgets(
  savedTemplate: ExtendedTemplateConfig,
): ExtendedTemplateConfig {
  return (Object.keys(template) as Variants[]).reduce((acc, variant) => {
    const savedById = new Map(
      savedTemplate[variant].map((item) => [item.i, item]),
    );

    acc[variant] = template[variant].map(
      (defaultItem) => savedById.get(defaultItem.i) ?? defaultItem,
    );

    return acc;
  }, {} as ExtendedTemplateConfig);
}

function withRefreshStatusFromFetch(
  metrics: OperationalDashboardMetrics,
  fetchedAt: number,
): OperationalDashboardMetrics {
  return {
    ...metrics,
    refreshStatus: buildOperationalDashboardRefreshStatus(
      new Date(fetchedAt),
      metrics.refreshStatus.sourceNote,
    ),
  };
}

function WidgetContent({ children }: PropsWithChildren) {
  return (
    <Card isPlain isFullHeight>
      <CardBody>{children}</CardBody>
    </Card>
  );
}

function MetricCard({ metric }: { metric: OperationalMetric }) {
  return (
    <WidgetContent>
      <Content>
        {metric.trend ? (
          <Stack hasGutter>
            <StackItem>
              <Flex justifyContent={{ default: "justifyContentCenter" }}>
                <FlexItem>
                  <h2>{metric.value}</h2>
                </FlexItem>
              </Flex>
            </StackItem>
            <StackItem>
              <TrendSparklineChart trend={metric.trend} />
            </StackItem>
          </Stack>
        ) : (
          <h2>{metric.value}</h2>
        )}
        <small>{metric.subtitle}</small>
        <p>
          <small>{metric.delta} vs previous period</small>
        </p>
      </Content>
    </WidgetContent>
  );
}

function SignupTrendCard({
  signupTrend,
}: {
  signupTrend: readonly SignupTrendPoint[];
}) {
  return (
    <WidgetContent>
      <Split hasGutter>
        {signupTrend.map((point) => (
          <SplitItem key={point.label}>
            <Content>
              <h3>{point.value}</h3>
              <small>{point.label}</small>
            </Content>
          </SplitItem>
        ))}
      </Split>
    </WidgetContent>
  );
}

function RefreshCard({
  refreshStatus,
}: {
  refreshStatus: OperationalDashboardRefreshStatus;
}) {
  return (
    <WidgetContent>
      <Content>
        <p>Last successful refresh: {refreshStatus.lastSuccessfulRefresh}</p>
        <p>Cadence: {refreshStatus.cadence}</p>
        <small>{refreshStatus.sourceNote}</small>
      </Content>
    </WidgetContent>
  );
}

function createWidgetMapping(
  metrics: OperationalDashboardMetrics,
): WidgetMapping {
  const metricById = new Map(
    metrics.metrics.map((metric) => [metric.id, metric]),
  );

  const renderMetric = (metricId: string) => {
    const metric = metricById.get(metricId);
    if (!metric) {
      return (
        <WidgetContent>
          <Bullseye>
            <EmptyState headingLevel="h3" variant={EmptyStateVariant.sm}>
              <Title headingLevel="h3">Metric unavailable</Title>
              <EmptyStateBody>
                This widget is not configured in the dashboard metrics payload.
              </EmptyStateBody>
            </EmptyState>
          </Bullseye>
        </WidgetContent>
      );
    }

    return <MetricCard metric={metric} />;
  };

  return {
    "active-users": {
      defaults: { h: 5, maxH: 7, minH: 5, w: 1 },
      config: { icon: <UsersIcon />, title: "Active users" },
      renderWidget: () => renderMetric("active-users"),
    },
    "provisioned-gateways": {
      defaults: { h: 5, maxH: 7, minH: 5, w: 1 },
      config: { icon: <ClusterIcon />, title: "Provisioned gateways" },
      renderWidget: () => renderMetric("provisioned-gateways"),
    },
    "provisioned-sandboxes": {
      defaults: { h: 5, maxH: 7, minH: 5, w: 1 },
      config: { icon: <CubesIcon />, title: "Provisioned sandboxes" },
      renderWidget: () => renderMetric("provisioned-sandboxes"),
    },
    refresh: {
      defaults: { h: 5, maxH: 7, minH: 4, w: 4 },
      config: { icon: <ClockIcon />, title: "Refresh status" },
      renderWidget: () => <RefreshCard refreshStatus={metrics.refreshStatus} />,
    },
    signups: {
      defaults: { h: 3, maxH: 6, minH: 3, w: 1 },
      config: { icon: <UserIcon />, title: "User signups" },
      renderWidget: () => renderMetric("signups"),
    },
    "signup-trend": {
      defaults: { h: 5, maxH: 8, minH: 4, w: 8 },
      config: { icon: <UsersIcon />, title: "Signup trend" },
      renderWidget: () => <SignupTrendCard signupTrend={metrics.signupTrend} />,
    },
  };
}

export interface OperationalDashboardPageProps {
  metrics?: OperationalDashboardMetrics;
  title?: string;
}

export function OperationalDashboardPage({
  metrics,
  title = "HyperShell operational dashboard",
}: OperationalDashboardPageProps) {
  const { dashboard } = useDashboardUi();
  const queryClient = useQueryClient();
  const metricsQuery = useQuery({
    enabled: metrics === undefined,
    queryFn: ({ signal }) => dashboard.getOperationalMetrics(signal),
    queryKey: operationalDashboardMetricsQueryKey(),
    refetchInterval: operationalDashboardRefreshPollMilliseconds,
    staleTime: operationalDashboardStaleMilliseconds,
  });
  const dashboardMetrics = useMemo(():
    OperationalDashboardMetrics | undefined => {
    if (metrics !== undefined) {
      return metrics;
    }

    if (metricsQuery.data === undefined) {
      return undefined;
    }

    return withRefreshStatusFromFetch(
      metricsQuery.data,
      metricsQuery.dataUpdatedAt,
    );
  }, [metrics, metricsQuery.data, metricsQuery.dataUpdatedAt]);
  const handleRefresh = useCallback(async () => {
    await queryClient.fetchQuery({
      queryFn: ({ signal }) => dashboard.getOperationalMetrics(signal),
      queryKey: operationalDashboardMetricsQueryKey(),
      staleTime: 0,
    });
  }, [dashboard, queryClient]);

  const savedTemplate = useMemo<ExtendedTemplateConfig>(() => {
    if (typeof window === "undefined") {
      return template;
    }

    try {
      const rawTemplate = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (!rawTemplate) {
        return template;
      }

      return restoreRequiredWidgets(
        JSON.parse(rawTemplate) as ExtendedTemplateConfig,
      );
    } catch {
      return template;
    }
  }, []);
  const [dashboardTemplate, setDashboardTemplate] =
    useState<ExtendedTemplateConfig>(savedTemplate);
  const [gridLayoutKey, setGridLayoutKey] = useState(0);
  const widgetMapping = useMemo(
    () =>
      dashboardMetrics ? createWidgetMapping(dashboardMetrics) : undefined,
    [dashboardMetrics],
  );

  useEffect(() => {
    document.body.classList.add(OPERATIONAL_DASHBOARD_BODY_CLASS);
    hideRemoveWidgetMenuItems(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLElement) {
            hideRemoveWidgetMenuItems(node);
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      document.body.classList.remove(OPERATIONAL_DASHBOARD_BODY_CLASS);
    };
  }, []);

  const handleTemplateChange = (nextTemplate: ExtendedTemplateConfig) => {
    if (!preservesRequiredWidgets(nextTemplate)) {
      setGridLayoutKey((currentKey) => currentKey + 1);
      return;
    }

    setDashboardTemplate(nextTemplate);

    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      LAYOUT_STORAGE_KEY,
      JSON.stringify(nextTemplate),
    );
  };

  return (
    <PageSection isFilled padding={{ default: "padding" }}>
      <Flex
        alignItems={{ default: "alignItemsFlexStart" }}
        justifyContent={{ default: "justifyContentSpaceBetween" }}
      >
        <FlexItem>
          <Content>
            <Title headingLevel="h1">{title}</Title>
            <p>
              Early dashboard aligned to HYPERSHELL-112 with mocked values for
              signup, active user, and provisioned resource metrics.
            </p>
          </Content>
        </FlexItem>
        {metrics === undefined ? (
          <FlexItem>
            <ResourceRefreshButton
              ariaLabel={REFRESH_DASHBOARD_ARIA_LABEL}
              isRefreshing={metricsQuery.isFetching}
              onRefresh={() => {
                void handleRefresh();
              }}
            />
          </FlexItem>
        ) : null}
      </Flex>
      {metricsQuery.isPending && metrics === undefined ? (
        <Bullseye>
          <Spinner aria-label="Loading operational dashboard metrics" />
        </Bullseye>
      ) : null}
      {metricsQuery.isError && metrics === undefined ? (
        <Alert
          title="Operational dashboard metrics are unavailable"
          variant="danger"
        >
          {metricsQuery.error instanceof Error
            ? metricsQuery.error.message
            : "An unexpected error occurred while loading dashboard metrics."}
        </Alert>
      ) : null}
      {widgetMapping ? (
        <GridLayout
          key={gridLayoutKey}
          columns={CUSTOM_COLUMNS}
          onTemplateChange={handleTemplateChange}
          template={dashboardTemplate}
          widgetMapping={widgetMapping}
        />
      ) : null}
    </PageSection>
  );
}
