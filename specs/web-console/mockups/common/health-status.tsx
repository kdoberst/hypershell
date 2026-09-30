import { Icon } from "@patternfly/react-core";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from "@patternfly/react-icons";

export function HealthStatus({ label = "Healthy" }: { label?: string }) {
  const status = label.toLowerCase();
  const isWarning = status === "degraded";
  const isDanger = status === "failed" || status === "unavailable";
  const appearance = isWarning ? "warning" : isDanger ? "danger" : "success";
  const StatusIcon = isWarning ? ExclamationTriangleIcon : isDanger ? ExclamationCircleIcon : CheckCircleIcon;

  return (
    <span>
      <Icon isInline status={appearance}>
        <StatusIcon aria-hidden />
      </Icon>{" "}
      {label}
    </span>
  );
}
