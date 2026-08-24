export interface OperationalMetricTrendPoint {
  label: string;
  value: number;
}

export interface OperationalMetricTrend {
  label: string;
  points: readonly OperationalMetricTrendPoint[];
  xAxisLabel: string;
  yAxisLabel: string;
}

export interface OperationalMetric {
  delta: string;
  id: string;
  subtitle: string;
  title: string;
  trend?: OperationalMetricTrend;
  value: string;
}

export interface SignupTrendPoint {
  label: string;
  value: number;
}

export interface OperationalDashboardRefreshStatus {
  cadence: string;
  lastSuccessfulRefresh: string;
  sourceNote: string;
}

export interface OperationalDashboardMetrics {
  metrics: readonly OperationalMetric[];
  refreshStatus: OperationalDashboardRefreshStatus;
  signupTrend: readonly SignupTrendPoint[];
}

export interface DashboardInvocationContext {
  correlationId: string;
  signal?: AbortSignal;
}

/** Application-owned driven port for operational dashboard metrics. */
export interface DashboardControlPlane {
  getOperationalMetrics(
    context: DashboardInvocationContext,
  ): Promise<OperationalDashboardMetrics>;
}

/** Driving entry port used by the operational dashboard presentation adapters. */
export interface DashboardOperations {
  getOperationalMetrics(
    signal?: AbortSignal,
  ): Promise<OperationalDashboardMetrics>;
}

/** Application-owned port for nondeterministic workflow context. */
export interface DashboardWorkflowRuntime {
  createCorrelationId(): string;
}
