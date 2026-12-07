/*
 * Mock data for the Platform service accounts mockups. Fictional people,
 * deterministic values, no real credentials.
 */

/*
 * API statuses a user can see. The API also has `error`, but it is only set
 * on a failed create and the record is deleted right away, so it never
 * appears in the console. `degraded` only means a disable or enable is still
 * being applied.
 */
export type PlatformServiceAccountStatus =
  "provisioning" | "ready" | "degraded" | "disabled" | "deleting";

export type PlatformServiceAccount = {
  id: string;
  name: string;
  description?: string;
  costCenter?: string;
  status: PlatformServiceAccountStatus;
  /** For `degraded`: which requested change is still being applied. */
  pendingChange?: "disable" | "enable";
  owners: string[];
  created: string;
  createdBy: string;
  secretGenerated?: string;
  clientId: string;
};

export type GatewayRole = "Owner" | "Admin" | "User";

export type AccountGateway = {
  name: string;
  role: GatewayRole;
  soleOwner: boolean;
};

/** The signed-in mock user. */
export const currentUser = "Ada Lovelace";

/*
 * Usernames for the people in these mockups. The owners list returns
 * username, name, and email for each owner (#1262).
 */
export const ownerUsernames: Record<string, string> = {
  "Ada Lovelace": "alovelace",
  "Lee Okafor": "lokafor",
  "Marcus Lindqvist": "mlindqvist",
  "Priya Raman": "praman",
  "Sofia Ortega": "sortega",
};

export const accounts: PlatformServiceAccount[] = [
  {
    id: "35GtY7kPqW2n",
    name: "fleet-bot",
    description: "CI for the fleet team",
    costCenter: "cc-1042",
    status: "ready",
    owners: ["Ada Lovelace", "Lee Okafor"],
    created: "Dec 02, 2026",
    createdBy: "Ada Lovelace",
    secretGenerated: "Dec 02, 2026, 9:14 AM UTC",
    clientId: "hs-psa-35GtY7kPqW2n",
  },
  {
    id: "2Hc8RmLx4TbQ",
    name: "release-pipeline",
    description: "Builds and promotes gateway releases",
    costCenter: "cc-2000",
    status: "ready",
    owners: ["Ada Lovelace"],
    created: "Nov 18, 2026",
    createdBy: "Ada Lovelace",
    secretGenerated: "Nov 30, 2026, 4:02 PM UTC",
    clientId: "hs-psa-2Hc8RmLx4TbQ",
  },
  {
    id: "7Wn3KdPs9VfA",
    name: "nightly-eval-runner",
    status: "ready",
    owners: ["Ada Lovelace", "Priya Raman"],
    created: "Nov 04, 2026",
    createdBy: "Priya Raman",
    secretGenerated: "Nov 04, 2026, 11:47 AM UTC",
    clientId: "hs-psa-7Wn3KdPs9VfA",
  },
  {
    id: "4Qz6TyHj1MeR",
    name: "payments-ci",
    description: "Paused while the payments team migrates runners",
    costCenter: "cc-3150",
    status: "disabled",
    owners: ["Ada Lovelace"],
    created: "Oct 21, 2026",
    createdBy: "Ada Lovelace",
    secretGenerated: "Oct 21, 2026, 2:30 PM UTC",
    clientId: "hs-psa-4Qz6TyHj1MeR",
  },
  {
    id: "9Ls2VbNc5XgK",
    name: "analytics-platform-data-sync-automation",
    description:
      "Syncs sandbox usage data into the analytics warehouse every hour",
    costCenter: "analytics.platform-shared_eu",
    status: "degraded",
    pendingChange: "disable",
    owners: ["Ada Lovelace", "Marcus Lindqvist"],
    created: "Oct 05, 2026",
    createdBy: "Marcus Lindqvist",
    secretGenerated: "Oct 05, 2026, 9:35 PM UTC",
    clientId: "hs-psa-9Ls2VbNc5XgK",
  },
  {
    id: "1Fp7GwRt8YuD",
    name: "docs-preview-bot",
    costCenter: "cc-1042",
    status: "provisioning",
    owners: ["Ada Lovelace"],
    created: "Dec 06, 2026",
    createdBy: "Ada Lovelace",
    clientId: "hs-psa-1Fp7GwRt8YuD",
  },
];

/** Accounts a platform admin also sees (owned by other people). */
export const otherTeamsAccounts: PlatformServiceAccount[] = [
  {
    id: "8Tr5PnWc2LqZ",
    name: "ml-training-scheduler",
    description: "Schedules nightly training sandboxes",
    costCenter: "cc-4410",
    status: "ready",
    owners: ["Marcus Lindqvist", "Sofia Ortega"],
    created: "Aug 29, 2026",
    createdBy: "Sofia Ortega",
    secretGenerated: "Nov 11, 2026, 10:20 AM UTC",
    clientId: "hs-psa-8Tr5PnWc2LqZ",
  },
  {
    id: "3Bv9XkJd6NpF",
    name: "security-scanner",
    costCenter: "cc-0007",
    status: "ready",
    owners: ["Priya Raman"],
    created: "Jul 14, 2026",
    createdBy: "Priya Raman",
    secretGenerated: "Jul 14, 2026, 3:12 PM UTC",
    clientId: "hs-psa-3Bv9XkJd6NpF",
  },
];

export const fleetBot = accounts[0];
export const releasePipeline = accounts[1];
export const nightlyEvalRunner = accounts[2];
export const paymentsCi = accounts[3];
export const analyticsSync = accounts[4];
export const docsPreviewBot = accounts[5];

/** The account shown right after a successful create. */
export const newAccount: PlatformServiceAccount = {
  id: "5Nd8QpVw2KrC",
  name: "release-bot",
  description: "Tags and publishes nightly builds",
  costCenter: "cc-2000",
  status: "ready",
  owners: ["Ada Lovelace"],
  created: "Dec 06, 2026",
  createdBy: "Ada Lovelace",
  secretGenerated: "Dec 06, 2026, 10:42 AM UTC",
  clientId: "hs-psa-5Nd8QpVw2KrC",
};

/* Mockup-only story IDs for links between the two pages. */
export const psaStories = {
  list: "mockups-platform-service-accounts-list--default",
  details: "mockups-platform-service-accounts-detail--details",
  owners: "mockups-platform-service-accounts-detail--owners",
  gateways: "mockups-platform-service-accounts-detail--gateways",
};

export const connection = {
  issuer: "https://keycloak.hypershell.example/realms/hypershell",
  tokenEndpoint:
    "https://keycloak.hypershell.example/realms/hypershell/protocol/openid-connect/token",
  managementScope: "hypershell-api-access",
  tokenLifetime: "5 minutes (300 seconds)",
  apiUrl: "https://api.hypershell.example",
};

export const mockClientSecret = "mock-one-time-client-secret";

/** Gateways fleet-bot has a role on that the viewer can access. */
export const fleetBotGateways: AccountGateway[] = [
  { name: "gw-ci", role: "Owner", soleOwner: true },
  { name: "gw-team", role: "User", soleOwner: false },
  { name: "payments-gateway", role: "Admin", soleOwner: false },
  { name: "ml-training-gateway", role: "Owner", soleOwner: false },
];

/** Gateways fleet-bot has a role on that the viewer cannot access. */
export const fleetBotHiddenGatewayCount = 2;

/** Gateways for the delete-warning state: roles, but not sole owner anywhere. */
export const warningGateways: AccountGateway[] = fleetBotGateways.filter(
  ({ soleOwner }) => !soleOwner,
);

/** Gateways for the delete-blocked state: only the sole-owner ones. */
export const soleOwnerGateways: AccountGateway[] = fleetBotGateways.filter(
  ({ soleOwner }) => soleOwner,
);

export const hsctlLoginCommand = (clientId: string) =>
  `hsctl login --url ${connection.apiUrl} \\
  --client-id ${clientId} \\
  --client-secret-file ./client-secret`;

export const ciEnvironmentCommand = (clientId: string) =>
  `export HSCTL_URL=${connection.apiUrl}
export HSCTL_CLIENT_ID=${clientId}
export HSCTL_CLIENT_SECRET="$CLIENT_SECRET_FROM_YOUR_SECRET_STORE"
hsctl list gateways`;
