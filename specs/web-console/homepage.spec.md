# Feature Specification: HyperShell Homepage

**Status**: Draft  
**Version**: 0.1.0  
**Created**: 2026-10-06

**Visual reference**: Approved homepage screenshot supplied on 2026-10-06; repository design-review story: `Mockups/Homepage` (`specs/web-console/mockups/homepage/homepage.stories.tsx`).

## Goals

- Give an authenticated user a clear starting point for HyperShell work.
- Provide a direct path to provision a gateway.
- Summarize the user's gateways, gateway attention state, cluster availability, and platform inventory.
- Show platform-wide inventory only to users with the `platform:admin` role.
- Preserve access to existing gateway and dashboard workflows.
- Keep known data visible when another homepage data source is unavailable.

## Non-Goals

- Redesigning the gateway list, gateway provisioning, gateway detail, operational dashboard, or reliability dashboard pages.
- Adding new backend resource types or new dashboard destinations.
- Defining a new status vocabulary for gateways or clusters.

## Actors

- **User**: An authenticated HyperShell console user who can access the homepage and the resources permitted by existing authorization rules.
- **HyperShell APIs**: Existing APIs that provide gateway, cluster, sandbox, and platform inventory data.

## User Scenarios & Testing

### User Story 1 - Start gateway work (Priority: P1)

As a user, I want the homepage to explain HyperShell and provide a prominent provisioning action so that I can start using a gateway.

**Why this priority**: Gateway provisioning is the primary first-use action.
**Independent Test**: Open `/` and activate the provisioning action.

**Acceptance Scenarios**:

1. **Given** the user opens `/`, **when** the homepage loads, **then** the page displays the title `Welcome to HyperShell` and the description `A friendly starting point for your HyperShell work.`
2. **Given** the homepage is displayed, **when** the user selects `Provision gateway`, **then** the user navigates to `/gateways/new`.
3. **Given** the user opens `/gateways`, **when** the gateway list route loads, **then** the existing gateway list page remains available.

### User Story 2 - Review personal gateways (Priority: P1)

As a user, I want to see how many gateways I own and open the gateway list so that I can manage my gateways.

**Why this priority**: The homepage must connect the user to their existing resources.
**Independent Test**: Load the homepage with zero and non-zero owned gateways.

**Acceptance Scenarios**:

1. **Given** the user owns `N` gateways, **when** the homepage loads the gateway data, **then** the `Your gateways` card displays `N gateways owned by you`.
2. **Given** the user owns zero gateways, **when** the homepage loads, **then** the `Your gateways` card displays a count of `0` and retains the `Provision gateway` action.
3. **Given** the homepage is displayed, **when** the user selects `View my gateways`, **then** the user navigates to `/gateways`.

### User Story 3 - Act on gateway attention items (Priority: P1)

As a user, I want to see gateways that need attention and open each affected gateway so that I can respond to problems.

**Why this priority**: Actionable health information is more useful than an aggregate count alone.
**Independent Test**: Load the homepage with healthy, degraded, and failed gateways.

**Acceptance Scenarios**:

1. **Given** at least one gateway is degraded or failed, **when** the homepage loads, **then** the `Needs attention` card lists each gateway requiring attention with its gateway name, explanatory status text, and severity label.
2. **Given** an attention item represents gateway `<gatewayid>`, **when** the user selects the gateway name, **then** the user navigates to `/gateways/<gatewayid>`.
3. **Given** no gateway needs attention, **when** the homepage loads, **then** the card displays a success indicator and an empty healthy state.
4. **Given** at least one gateway is degraded and no gateway is failed, **when** the homepage loads, **then** the card displays a warning indicator.
5. **Given** at least one gateway is failed, **when** the homepage loads, **then** the card displays a danger indicator.

### User Story 4 - Assess cluster availability (Priority: P1)

As a user, I want to understand whether the clusters supporting HyperShell are healthy so that I can distinguish platform health from gateway health.

**Why this priority**: Cluster health affects gateway reliability and requires separate visibility.
**Independent Test**: Load the homepage with healthy, degraded, and failed cluster states.

**Acceptance Scenarios**:

1. **Given** all clusters are up and running, **when** the homepage loads, **then** `Cluster availability` displays a success indicator and the available cluster count.
2. **Given** at least one cluster is degraded and no cluster is in an error state, **when** the homepage loads, **then** `Cluster availability` displays a warning indicator.
3. **Given** at least one cluster is in an error state, **when** the homepage loads, **then** `Cluster availability` displays a danger indicator.
4. **Given** cluster data is unavailable, **when** the homepage loads, **then** the card displays an error or unavailable state without inventing a cluster count.

### User Story 5 - Review platform overview (Priority: P1)

As a user, I want to see platform-wide gateway, provisioning, failure, sandbox, and cluster health totals so that I can understand overall system activity.

**Why this priority**: The overview provides context beyond the user's personal gateways.
**Independent Test**: Load the homepage with representative platform totals and verify the displayed values and existing dashboard links.

**Acceptance Scenarios**:

1. **Given** platform inventory data is available, **when** the homepage loads, **then** `Platform overview` displays gateway total, provisioning total, failed total, active sandbox total, and cluster health summary.
2. **Given** the existing operational dashboard route is available, **when** the user selects `Operational dashboard`, **then** the user navigates to the existing operational dashboard route.
3. **Given** the existing reliability dashboard route is available, **when** the user selects `Reliability dashboard`, **then** the user navigates to the existing reliability dashboard route.
4. **Given** one platform metric is unavailable, **when** the homepage loads, **then** the remaining known metrics remain visible and the unavailable metric displays an error or unavailable state.
5. **Given** the user does not have the `platform:admin` role, **when** the homepage loads, **then** the homepage does not render the `Platform overview` card or its platform-wide data.

### User Story 6 - Contact the HyperShell team (Priority: P2)

As a user, I want a direct link to the HyperShell team channel so that I can get onboarding help or report problems.

**Why this priority**: Support access reduces friction during onboarding and incidents.
**Independent Test**: Select the contact action and verify the configured destination.

**Acceptance Scenarios**:

1. **Given** the homepage is displayed, **when** the user selects `Open in Slack`, **then** the browser opens `https://app.slack.com/client/E030G10V24F/C0BR5DM47Q9`.

## Edge Cases

- The homepage SHALL render known cards when only some API requests succeed.
- A failed API request SHALL NOT be represented as zero, healthy, or complete data.
- An empty owned-gateway result SHALL remain distinct from unavailable owned-gateway data.
- An empty needs-attention result SHALL communicate that no gateway needs attention.
- The homepage SHALL remain usable at narrow viewport widths, with cards reflowing without horizontal scrolling.
- Status icons and labels SHALL have accessible names and SHALL not rely on color alone.
- The homepage SHALL use existing authorization behavior for every API-backed value and destination.

## Requirements

### Functional Requirements

- **FR-000**: The homepage SHALL classify every canonical gateway phase as follows:
  - `Running`: good.
  - `Pending`: warning.
  - `Provisioning`: warning.
  - `Degraded`: warning.
  - `Failed`: error.
- **FR-000a**: The homepage SHALL use the gateway phase as the source of truth for gateway severity classification; the human-readable gateway `status` field SHALL provide the displayed reason and SHALL NOT replace the phase classification.
- **FR-000b**: The homepage SHALL classify every canonical managed-cluster derived health state as follows:
  - `Healthy`: good.
  - `Unknown`: warning.
  - `Offline`: error.
- **FR-000c**: The homepage SHALL derive managed-cluster health from the existing cluster liveness contract: `last_seen_at` younger than 5 minutes is `Healthy`, 5 to 30 minutes is `Unknown`, and older than 30 minutes is `Offline`.
- **FR-001**: The user SHALL be able to access the homepage at `/`.
- **FR-002**: The web console SHALL route `/gateways` to the existing gateway list page.
- **FR-003**: The homepage SHALL display the six mockup sections: welcome/provisioning, Your gateways, Needs attention, Cluster availability, Platform overview, and Slack contact.
- **FR-004**: The user SHALL be able to navigate from `Provision gateway` to `/gateways/new`.
- **FR-005**: The user SHALL be able to navigate from `View my gateways` to `/gateways`.
- **FR-006**: The user SHALL be able to navigate from each gateway attention item to `/gateways/<gatewayid>`.
- **FR-007**: The homepage SHALL load dynamic values from existing application APIs and SHALL NOT use hard-coded production resource data.
- **FR-008**: The homepage SHALL display a success indicator when all clusters are up and running.
- **FR-009**: The homepage SHALL display a warning indicator when at least one cluster is degraded and no cluster is in an error state.
- **FR-010**: The homepage SHALL display a danger indicator when at least one cluster is in an error state.
- **FR-011**: The homepage SHALL apply the equivalent success, warning, and danger rules to gateway attention status.
- **FR-012**: The homepage SHALL display gateway attention items with gateway identity, reason, and severity.
- **FR-013**: The homepage SHALL preserve successful data when an independent API-backed card fails.
- **FR-014**: The homepage SHALL display an error or unavailable state for data that cannot be loaded.
- **FR-015**: The homepage SHALL display zero as a valid owned-gateway count when the API confirms that the user owns no gateways.
- **FR-016**: The homepage SHALL link to the existing operational dashboard route.
- **FR-017**: The homepage SHALL link to the existing reliability dashboard route.
- **FR-018**: The homepage SHALL link `Open in Slack` to `https://app.slack.com/client/E030G10V24F/C0BR5DM47Q9`.
- **FR-019**: The homepage SHALL follow the repository's PatternFly, accessibility, localization, and production data-boundary standards.
- **FR-020**: The homepage SHALL provide a production Storybook story with deterministic session, API, query, and loader data for visual verification.
- **FR-021**: The homepage SHALL render the `Platform overview` card only when the current user has the `platform:admin` role.
- **FR-022**: The homepage SHALL NOT request or display platform-wide overview data for a user without the `platform:admin` role.
- **FR-023**: The homepage page surface SHALL render its header in a default white `PageSection` and its filled content body in a secondary gray `PageSection`. The full-shell mockup, shell-free parity story, production story, and runtime page SHALL preserve these same page-owned background regions.

### Key Entities

- **Owned gateway summary**: The count of gateways visible to the current user under existing authorization rules.
- **Gateway attention item**: A gateway identifier, display name, attention reason, and severity derived from existing gateway status data.
- **Cluster availability summary**: Cluster total and health state derived from existing cluster data.
- **Platform overview**: Fleet-wide gateway totals, provisioning and failure totals, active sandbox total, and cluster health summary.

## Success Criteria

### Measurable Outcomes

- **SC-001**: The homepage route `/` renders the complete six-section page at desktop and narrow viewport sizes in the production Storybook story.
- **SC-002**: Every navigation action defined in FR-004 through FR-006 and FR-016 through FR-018 reaches its specified destination.
- **SC-003**: The visual verification gate passes for the shell-free production and parity stories at desktop and narrow viewports.
- **SC-004**: Tests verify success, warning, danger, empty, partial-data, and unavailable-data states for gateway and cluster summaries.
- **SC-005**: The production data-boundary check reports no mockup scenario selectors or hard-coded resource fixtures in production code.

## Assumptions

- Existing APIs already expose the gateway, cluster, sandbox, and platform inventory data required by the mockup.
- Existing routes for the operational and reliability dashboards remain unchanged.
- The Slack URL is provisional and may be updated before release without changing the homepage information architecture.
- Existing authentication and authorization rules apply to the homepage and its API calls.
