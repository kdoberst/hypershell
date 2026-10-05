# Feature Specification: Home Page

**Status**: Draft
**Version**: 0.2.0
**Created**: 2026-10-05

## Goals

- Give every authenticated user a useful starting point for HyperShell.
- Make gateway provisioning the primary home-page action.
- Summarize the authenticated user's gateways and gateway health.
- Summarize cluster availability relevant to the authenticated user.
- Give platform administrators a concise platform-wide overview.
- Provide direct paths to gateway management, dashboards, gateway consoles, and support.

## Non-Goals

- The home page SHALL NOT replace the gateway list, gateway console, operational dashboard, or reliability dashboard.
- The home page SHALL NOT provide detailed gateway, cluster, sandbox, or reliability investigation.
- The home page SHALL NOT change gateway or platform authorization.
- The home page SHALL NOT provide environment selection.

## Actors

- **Authenticated user**: A signed-in person who can view the home page and the resources authorized for that person.
- **Platform administrator**: An authenticated user authorized to view platform-wide gateway, cluster, and sandbox information.

## User Scenarios & Testing

### User Story 1 - Start gateway work (Priority: P1)

As an authenticated user, I want a clear explanation of HyperShell and a prominent provisioning action so that I can start work quickly.

**Independent Test**: Open the home page as a user who can provision a gateway and activate Provision gateway.

**Acceptance Scenarios**:

1. **Given** an authenticated user can provision a gateway, **when** the home page loads, **then** the page displays the “Pick a gateway. Ship your sandboxes.” hero and an enabled “Provision gateway” action.
2. **Given** an authenticated user selects “Provision gateway”, **when** the action is activated, **then** the application opens the gateway provisioning flow.
3. **Given** an authenticated user cannot provision a gateway, **when** the home page loads, **then** the page displays a disabled “Provision gateway” action and explains that provisioning is managed by an administrator.

### User Story 2 - Review personal gateway status (Priority: P1)

As an authenticated user, I want to see my gateway count and gateways needing attention so that I can choose the appropriate next action.

**Independent Test**: Open the home page with live gateway data containing healthy and unhealthy gateways, then verify the count, attention list, statuses, and gateway-list link.

**Acceptance Scenarios**:

1. **Given** live gateway data is available, **when** the home page loads, **then** the page displays the number of gateways owned by the authenticated user.
2. **Given** one or more accessible gateways have degraded or failed status, **when** the home page loads, **then** the page lists each affected gateway with its name, status detail, and status treatment.
3. **Given** no accessible gateway needs attention, **when** the home page loads, **then** the page displays “All gateways are healthy” with a success treatment.
4. **Given** an authenticated user selects “View my gateways”, **when** the action is activated, **then** the application navigates to `/gateways`.
5. **Given** an authenticated user selects an affected gateway name, **when** the action is activated, **then** the application navigates to that gateway's console at `/gateways/{gatewayName}/console`.

### User Story 3 - Understand cluster availability (Priority: P1)

As an authenticated user, I want a summary of cluster availability so that I can distinguish a gateway issue from a broader cluster issue.

**Independent Test**: Open the home page with healthy, partial, and unavailable cluster data and verify the corresponding summary and status treatment.

**Acceptance Scenarios**:

1. **Given** all relevant clusters are available, **when** the home page loads, **then** the page states that all relevant clusters are up and running.
2. **Given** cluster health is incomplete, **when** the home page loads, **then** the page identifies the affected cluster and displays a degraded status.
3. **Given** a relevant cluster is unavailable, **when** the home page loads, **then** the page identifies the affected cluster and displays an unavailable status.
4. **Given** gateway or cluster information is incomplete, **when** the home page loads, **then** the page displays a non-blocking warning that some home-page information is unavailable.

### User Story 4 - Review platform overview (Priority: P2)

As a platform administrator, I want a concise platform overview so that I can recognize broad platform conditions and open the appropriate dashboard.

**Independent Test**: Open the home page as a platform administrator and as a non-administrator, then verify that the platform overview is visible only to the platform administrator.

**Acceptance Scenarios**:

1. **Given** the authenticated user is a platform administrator, **when** the home page loads, **then** the page displays the Platform overview card.
2. **Given** the platform overview is available, **when** the platform administrator views the card, **then** the card displays gateway total, provisioning count, failed count, active sandbox count, and cluster health.
3. **Given** the platform administrator selects “Operational dashboard”, **when** the action is activated, **then** the application navigates to `/dashboard`.
4. **Given** the platform administrator selects “Reliability dashboard”, **when** the action is activated, **then** the application navigates to `/dashboard/reliability`.
5. **Given** the authenticated user is not a platform administrator, **when** the home page loads, **then** the page does not display the Platform overview card.

### User Story 5 - Contact support (Priority: P2)

As an authenticated user, I want a direct support link so that I can ask questions or report a problem.

**Independent Test**: Open the home page and activate the support action.

**Acceptance Scenarios**:

1. **Given** the home page is displayed, **when** the user views the support card, **then** the page identifies `#forum-hypershell` as the support channel.
2. **Given** the user selects “Open in Slack”, **when** the action is activated, **then** the application opens the configured Slack destination.

## Edge Cases

- The page SHALL stack cards into a single-column layout on narrow viewports.
- A partial data response SHALL leave independently available cards usable.
- A cluster-unavailable state SHALL use a danger treatment; a degraded state SHALL use a warning treatment; a healthy state SHALL use a success treatment.
- The page SHALL preserve the authenticated user's authorized gateway and cluster visibility when rendering live data.
- The page SHALL retain gateway-list and support navigation when health information is unavailable.

## Requirements

### Functional Requirements

- **FR-001**: The authenticated user SHALL be able to view the Home page after authentication.
- **FR-002**: The Home page SHALL display the “Welcome to HyperShell” page title and supporting description.
- **FR-003**: The Home page SHALL display a gateway-provisioning hero card.
- **FR-004**: The Home page SHALL enable “Provision gateway” only when the authenticated user has permission to provision a gateway.
- **FR-005**: The Home page SHALL display the authenticated user's gateway count from live data.
- **FR-006**: The Home page SHALL provide navigation to `/gateways`.
- **FR-007**: The Home page SHALL display accessible gateways requiring attention from live data.
- **FR-008**: The Home page SHALL display each attention gateway's name, status, and status detail.
- **FR-009**: The Home page SHALL display an all-healthy state when no accessible gateway requires attention.
- **FR-010**: The Home page SHALL display cluster availability from live data.
- **FR-011**: The Home page SHALL distinguish healthy, degraded, and unavailable cluster states.
- **FR-012**: The Home page SHALL display a partial-data warning when live home-page data is incomplete.
- **FR-013**: The Home page SHALL display the Platform overview card only to platform administrators.
- **FR-014**: The Platform overview card SHALL display gateway, provisioning, failure, active sandbox, and cluster-health metrics from live data.
- **FR-015**: The Home page SHALL provide navigation to `/dashboard` and `/dashboard/reliability` from the Platform overview card.
- **FR-016**: The Home page SHALL display the `#forum-hypershell` support channel.
- **FR-017**: The Home page SHALL provide the configured Slack destination through “Open in Slack”.
- **FR-018**: The Home page SHALL use accessible, localized, PatternFly-consistent components and semantic status treatments.
- **FR-019**: The gateway list SHALL be available at `/gateways`.
- **FR-020**: The Home page SHALL be available at `/` and SHALL NOT serve as the gateway-list route.

### Key Entities

- **Gateway**: An accessible HyperShell gateway with a name, health status, and status detail.
- **Cluster**: A cluster hosting gateways, with an availability state and optional health detail.
- **Platform overview**: Authorized platform-wide counts for gateways, provisioning, failures, active sandboxes, and cluster health.
- **Support channel**: The configured Slack destination for HyperShell support.

## Success Criteria

- **SC-001**: Every authenticated user can identify the primary gateway action without navigating away from the Home page.
- **SC-002**: Every authenticated user can identify the user's gateway count and gateway health state without navigating away from the Home page.
- **SC-003**: Every authenticated user can reach `/gateways` in one selection.
- **SC-004**: Every authenticated user can distinguish healthy, degraded, and unavailable cluster states from the Home page.
- **SC-005**: Every authenticated user can reach the configured support channel from the Home page.
- **SC-006**: Every platform administrator can identify the platform overview metrics and reach both dashboards from the Home page.
- **SC-007**: No non-platform administrator can view the Platform overview card.
- **SC-008**: The Home page remains usable when the mockup's partial-health and cluster-unavailable states occur.
- **SC-009**: A user selecting “View my gateways” reaches the gateway list at `/gateways`, while `/` displays the Home page.

## Assumptions

- The application provides live gateway, cluster, platform, authorization, and support-destination data.
- Gateway console routes use `/gateways/{gatewayName}/console`.
- The Slack destination is configured by the application environment.
- Existing gateway provisioning, gateway list, operational dashboard, and reliability dashboard flows remain the owners of their respective workflows.
