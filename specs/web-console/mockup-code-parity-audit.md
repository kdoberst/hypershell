# Web console mockup-to-production parity audit

**Audit date:** 2026-11-17  
**Method:** Source-only comparison of authored mockups, production React components, routes, widget layouts, visible labels, message catalogs, and shared component implementations.  
**Snapshot policy:** No screenshots were captured and no snapshot artifacts were created or compared.

## Executive summary

The core dashboard mockups are structurally aligned with production: their widget sets, grid positions, and responsive stacking match the corresponding production layout templates. The homepage, gateway list, gateway detail, gateway creation form, and application shell also preserve the intended mockup structure, with production adding real routing, API loading, session handling, internationalization, and state management.

The audit found six substantive differences:

1. The Cost dashboard mockup has no production route or implementation.
2. Production dashboard time ranges do not match the mockup defaults.
3. The Reliability dashboard removes the time-range control shown in the mockup.
4. Gateway detail still omits Region and Runtime; the OIDC identity fields are now implemented.
5. Gateway creation is significantly more dynamic in production than in the mockup.
6. Agent SDLC and Delivery are substantially richer in production than in their mockups.

## Detailed findings

### 1. Cost dashboard is not implemented

**Severity:** High

The Cost dashboard mockup exists, but production does not expose it.

- Mockup: `specs/web-console/mockups/dashboards/cost-dashboard.tsx:29`
- Production routes omit `/dashboard/cost`: `components/web-console/app/routes.ts:11`
- Production dashboard secondary navigation omits Cost: `packages/operational-dashboard-ui/src/dashboard/dashboard-secondary-nav.tsx:17`

The mockup's dashboard navigation also links to `/dashboard/cost`, which is not a registered production route.

### 2. Dashboard time-range options differ

**Severity:** Medium

Authored dashboard mockups default to three time ranges:

- 7 days
- 30 days
- 90 days

Source: `specs/web-console/mockups/common/dashboard-controls.tsx:140`

Production only offers:

- 7 days
- 30 days

Source: `packages/operational-dashboard-ui/src/dashboard/dashboard-toolbar.tsx:95`

This affects the non-Usage dashboards that use the mockup default. The Usage mockup already limits itself to 7 and 30 days, so it matches production.

### 3. Reliability dashboard removes the time-range control

**Severity:** Medium

The Reliability mockup includes the shared dashboard time-range selector. Production explicitly disables it:

- Mockup uses the shared filter control: `specs/web-console/mockups/dashboards/reliability-dashboard.tsx:350`
- Production sets `showTimeRange={false}`: `packages/operational-dashboard-ui/src/pages/reliability-dashboard-page.tsx:542`

This is a visible control-level difference, not just an implementation detail.

### 4. Gateway detail partially restores mockup identity fields

**Severity:** Medium

**API availability finding:** This is not a single API-availability issue.

The OIDC values are available from the Gateway API. The Gateway response exposes `oidc` as a JSON-encoded object at `components/api-server/openapi/openapi.gateways.yaml:328`, and the web-console adapter parses `audience`, `client_id`, and `issuer` from that object at `components/web-console/app/adapters/api/gateway-operations.ts:172`. Existing adapter tests verify both successful parsing and malformed-JSON handling at `components/web-console/app/adapters/api/gateway-operations.test.ts:584`. Their earlier omission was a UI decision, not an API limitation.

Region and runtime are not top-level Gateway fields. They are available as managed-cluster capability labels, such as `region/us-east-1` and `runtime/kata`, through the ManagedCluster API's `capabilities` field at `components/api-server/openapi/openapi.managedClusters.yaml:316`. The web-console adapter currently maps only managed-cluster `id`, `name`, and `status` and discards `capabilities` at `components/web-console/app/adapters/api/gateway-operations.ts:331`. Producing the mockup's Region and Runtime fields would therefore require an additional managed-cluster lookup and mapping from capability labels, but it is not inherently impossible.

The gateway detail mockup includes these Identity fields:

- Gateway ID
- Namespace
- OIDC issuer
- OIDC client ID
- OIDC audience

Source: `specs/web-console/mockups/gateways/gateway-detail.tsx:1408`

The mockup also includes these Placement fields:

- Cluster type
- Cluster name
- Region
- Runtime

Source: `specs/web-console/mockups/gateways/gateway-detail.tsx:1453`

Production now renders:

- Gateway ID
- Namespace
- OIDC issuer
- OIDC client ID
- OIDC audience
- Cluster

Source: `packages/gateway-management-ui/src/pages/gateway-pages.tsx:1273`

The three OIDC fields are restored without an API change. Region and runtime remain omitted because they require enriching the current gateway-placement mapping with managed-cluster capabilities.

### 5. Gateway creation behavior has diverged from the static mockup

**Severity:** Medium

The gateway creation mockup uses local state and fixed provider/Kata constraints:

Source: `specs/web-console/mockups/gateways/provision-gateway.tsx:191`

Production adds substantially more behavior:

- Live placement-availability query: `packages/gateway-management-ui/src/gateways/gateway-create.tsx:571`
- Managed-placement detection: `packages/gateway-management-ui/src/gateways/gateway-create.tsx:608`
- Kind-only fallback: `packages/gateway-management-ui/src/gateways/gateway-create.tsx:622`
- No-managed-placement warning: `packages/gateway-management-ui/src/gateways/gateway-create.tsx:1104`
- Form validation and submission state through `react-hook-form`

The static mockup cannot represent the production availability states, disabled-option reasons, or Kind fallback behavior.

### 6. Agent SDLC production is richer than the mockup

**Severity:** Medium

The Agent SDLC mockup provides the core aging board, rework indicator, escalation lane, and release-by-hub-cluster matrix:

Source: `specs/web-console/mockups/dashboards/agent-sdlc-dashboard.tsx:253`

Production adds multiple interactive and informational layers:

- Label history: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:472`
- Notification drawer: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:1049`
- Shipped matrix: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:1383`
- Work-item detail drawer: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:1552`
- Shipped detail drawer: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:1716`
- Phase-transition flights: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:2136`
- Scope filtering: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:2229`
- Agent runtime metrics and detail: `packages/fleet-dashboard-ui/src/adapters/presentation/agent-sdlc/agent-sdlc-view.tsx:2328`

The mockup remains useful as a high-level design baseline, but it is no longer a complete representation of the production surface.

### 7. Delivery production is richer than the mockup

**Severity:** Medium

The Delivery mockup includes the primary change list, promotion history, now-and-next panel, and change details:

Source: `specs/web-console/mockups/dashboards/delivery-pipeline/delivery-pipeline-surface.tsx:721`

Production adds:

- Slower-than-usual state: `packages/fleet-dashboard-ui/src/adapters/presentation/delivery/delivery-view.tsx:317`
- Environment promotion history: `packages/fleet-dashboard-ui/src/adapters/presentation/delivery/delivery-view.tsx:434`
- Now-and-next panel: `packages/fleet-dashboard-ui/src/adapters/presentation/delivery/delivery-view.tsx:624`
- Expanded change details: `packages/fleet-dashboard-ui/src/adapters/presentation/delivery/delivery-view.tsx:953`
- Source-health alerts: `packages/fleet-dashboard-ui/src/adapters/presentation/delivery/delivery-view.tsx:1306`

As with Agent SDLC, the mockup is a baseline rather than a complete production parity surface.

## Matching areas

### Core dashboard layouts

The following dashboards preserve the approved mockup widget sets and grid arrangements:

- Adoption
- Provisioning
- Operational
- Platform inventory
- Reliability
- Usage

Representative source mappings:

| Mockup | Production |
| --- | --- |
| `specs/web-console/mockups/dashboards/adoption-dashboard.tsx:22` | `packages/operational-dashboard-ui/src/pages/adoption-dashboard-page.tsx:88` |
| `specs/web-console/mockups/dashboards/hub-cluster-dashboard.tsx:30` | `packages/operational-dashboard-ui/src/pages/provisioning-dashboard-page.tsx:97` |
| `specs/web-console/mockups/dashboards/operational-dashboard.tsx:28` | `packages/operational-dashboard-ui/src/dashboard/dashboard-layout-template.ts:46` |
| `specs/web-console/mockups/dashboards/platform-inventory-dashboard.tsx:20` | `packages/operational-dashboard-ui/src/pages/platform-inventory-dashboard-page.tsx:50` |
| `specs/web-console/mockups/dashboards/reliability-dashboard.tsx:24` | `packages/operational-dashboard-ui/src/dashboard/reliability-dashboard-layout-template.ts:17` |
| `specs/web-console/mockups/dashboards/usage-dashboard.tsx:95` | `packages/operational-dashboard-ui/src/dashboard/usage-dashboard-layout-template.ts:21` |

### Production-only dashboard behavior

Production dashboards intentionally include behavior that static mockups do not fully represent:

- API data loading
- Partial-load warnings
- Refresh and stale-data indicators
- Widget drawer interactions
- Layout persistence
- Metric-unavailable states
- Internationalized labels

These are not treated as parity defects unless they remove or replace visible controls or content required by the approved mockup.

### Homepage, gateway list, and application shell

These surfaces preserve their mockup structure:

- Homepage mockup: `specs/web-console/mockups/homepage/homepage.tsx:695`
- Homepage production: `components/web-console/app/features/homepage/homepage.tsx:821`
- Gateway list mockup: `specs/web-console/mockups/gateways/gateway-list.tsx:536`
- Gateway list production: `packages/gateway-management-ui/src/pages/gateway-pages.tsx:248`
- Application shell mockup: `specs/web-console/mockups/shell/mockup-template.tsx:105`
- Production shell: `components/web-console/app/features/shell/application-shell.tsx:1`

Production differences are primarily dynamic:

- Router links instead of static anchors
- Real session and user menu behavior
- Live gateway and dashboard data
- Internationalized labels
- Loading, error, and permission states

## Recommended follow-up

1. Decide whether Cost remains a planned dashboard. If so, add its production route and component; if not, remove it from mockup navigation and future-dashboard lists.
2. Confirm the intended dashboard time ranges. Either restore 90 days in production or update the shared mockup default to 7 and 30 days.
3. Confirm whether Reliability should expose a time-range control.
4. Decide whether Region and Runtime should be added to Gateway details. They require extending the managed-cluster mapping to retain capability labels; the OIDC fields are now implemented.
5. Refresh the Agent SDLC and Delivery mockups if full parity stories are expected to cover their expanded production behavior.
