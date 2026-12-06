import { Icon, Spinner } from "@patternfly/react-core";
import {
  BanIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  PendingIcon,
  UnknownIcon,
} from "@patternfly/react-icons";

import styles from "./health-status.module.css";

export type HealthStatusAppearance =
  | "danger"
  | "inactive"
  | "pending"
  | "progress"
  | "success"
  | "unknown"
  | "warning";

/*
 * Bounded domain-status mapping from icon-status-tokens.md. `disabled` is a
 * proposed addition (platform service accounts): a reversible stop that shows
 * the inactive treatment, never success or unknown.
 */
const statusAppearance: Record<string, HealthStatusAppearance> = {
  active: "success",
  available: "success",
  healthy: "success",
  ready: "success",
  running: "success",
  succeeded: "success",
  degraded: "warning",
  warning: "warning",
  error: "danger",
  failed: "danger",
  pending: "pending",
  provisioning: "progress",
  reconciling: "progress",
  revoking: "progress",
  deleting: "progress",
  updating: "progress",
  expired: "inactive",
  revoked: "inactive",
  disabled: "inactive",
};

export function appearanceForStatus(status: string): HealthStatusAppearance {
  return statusAppearance[status.toLowerCase()] ?? "unknown";
}

export function HealthStatus({
  appearance = "success",
  label = "Healthy",
}: {
  appearance?: HealthStatusAppearance;
  label?: React.ReactNode;
}) {
  let statusIcon: React.ReactNode;
  switch (appearance) {
    case "danger":
      statusIcon = (
        <Icon isInline status="danger">
          <ExclamationCircleIcon aria-hidden />
        </Icon>
      );
      break;
    case "inactive":
      statusIcon = (
        <Icon isInline>
          <BanIcon aria-hidden />
        </Icon>
      );
      break;
    case "pending":
      statusIcon = (
        <Icon isInline status="info">
          <PendingIcon aria-hidden />
        </Icon>
      );
      break;
    case "progress":
      statusIcon = <Spinner aria-hidden isInline role="presentation" />;
      break;
    case "success":
      statusIcon = (
        <Icon isInline status="success">
          <CheckCircleIcon aria-hidden />
        </Icon>
      );
      break;
    case "unknown":
      statusIcon = (
        <Icon isInline>
          <UnknownIcon aria-hidden />
        </Icon>
      );
      break;
    case "warning":
      statusIcon = (
        <Icon isInline status="warning">
          <ExclamationTriangleIcon aria-hidden />
        </Icon>
      );
      break;
  }

  return (
    <span
      className={
        appearance === "inactive" || appearance === "unknown"
          ? [styles.status, styles.subtle].join(" ")
          : styles.status
      }
    >
      {statusIcon}
      <span>{label}</span>
    </span>
  );
}
