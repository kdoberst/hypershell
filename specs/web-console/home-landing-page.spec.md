# Feature Specification: Home / Landing Page

**Status**: Draft  
**Version**: 0.1.0  
**Created**: 2026-09-30

## Goals

- Give every authenticated user a useful starting point after login.
- Make gateway provisioning an obvious and welcoming next step.
- Help users understand their gateway status and reach the separate gateway-list page.
- Show the authenticated user's gateway creation count.
- Show the availability of clusters relevant to the authenticated user.
- Keep users informed about notable product changes.
- Give users a clear way to contact the HyperShell support team.

## Non-Goals

- The page SHALL NOT provide environment selection for development, test, or production.
- The page SHALL NOT replace the operational or reliability dashboards.
- The page SHALL NOT define or change gateway authorization.
- The page SHALL NOT duplicate the full gateway console experience.

## Actors

- **Authenticated user**: A person who has successfully signed in and may view one or more gateways according to API-provided access.

## User Scenarios & Testing

### User Story 1 - Provision a gateway (Priority: P1)

As an authenticated user with permission to provision a gateway, I want a clear starting action on the homepage so that I can quickly create a gateway for my work.

**Why this priority**: Provisioning is the primary entry-point action for users who do not yet have a gateway.
**Independent Test**: Load the homepage for a user with provisioning permission and verify that the hero card clearly explains the action and opens the gateway-provisioning flow.

**Acceptance Scenarios**:

1. **Given** the user can provision a gateway, **When** the homepage loads, **Then** the page displays a prominent hero card with a friendly explanation and a clearly labeled Provision gateway action.
2. **Given** the user selects Provision gateway, **When** the action is activated, **Then** the application opens the existing gateway-provisioning flow.
3. **Given** the user already has gateways, **When** the homepage loads, **Then** the Provision gateway hero remains visible without obscuring the gateway summary or needs-attention information.
4. **Given** the user cannot provision a gateway, **When** the homepage loads, **Then** the page does not present an enabled Provision gateway action and explains the applicable next step.

### User Story 2 - Review gateway summary (Priority: P1)

As an authenticated user, I want to see how many gateways I have and which gateways need attention so that I can decide whether to open the gateway-list page.

**Why this priority**: The summary is the primary purpose of the page and keeps gateway management on its dedicated page.
**Independent Test**: Load the page with gateway summary data and verify that the count, attention list, and View my gateways link are correct.

**Acceptance Scenarios**:

1. **Given** the user has five gateways, **When** the landing page loads, **Then** the page displays “You have 5 gateways” or equivalent localized wording.
2. **Given** a gateway is Running/Ready or Provisioning, **When** the landing page loads, **Then** the gateway does not appear in the needs-attention list.
3. **Given** a gateway is Degraded, Failed, or otherwise unavailable, **When** the landing page loads, **Then** the page lists the gateway with its status and applicable recovery guidance.
4. **Given** the user selects View my gateways, **When** the action is activated, **Then** the application navigates to the separate gateway-list page.
5. **Given** the user has no gateways, **When** the landing page loads, **Then** the page displays a zero-gateway summary and the applicable next step.

### User Story 3 - Find product updates (Priority: P2)

As an authenticated user, I want to see recent product changes so that I understand what is new or changed.

**Why this priority**: Product updates help users understand changes without making the changelog the primary task.
**Independent Test**: Load the page with changelog entries and verify that the user can read the latest entries and open the complete changelog.

**Acceptance Scenarios**:

1. **Given** published changelog entries exist, **When** the user loads the landing page, **Then** the page displays the latest entries with a date, title, and concise summary.
2. **Given** more changelog entries exist than the page displays, **When** the user selects View all updates, **Then** the application opens the complete changelog.
3. **Given** the changelog is unavailable, **When** the user loads the landing page, **Then** the page preserves the gateway summary and displays a non-blocking message for the unavailable updates section.

### User Story 4 - Contact support (Priority: P2)

As an authenticated user, I want to find the support Slack channel so that I know where to ask for help.

**Why this priority**: A visible support path reduces uncertainty when a gateway is unavailable or the user needs assistance.
**Independent Test**: Load the page and verify that the support channel is visible and opens the configured Slack destination.

**Acceptance Scenarios**:

1. **Given** the support channel is configured, **When** the user views the landing page, **Then** the page displays the channel name and a link to the Slack destination.
2. **Given** the support channel is not configured, **When** the user views the landing page, **Then** the page does not display a broken link and provides the configured fallback contact instruction.

### User Story 5 - Understand gateway and cluster availability (Priority: P2)

As an authenticated user, I want a quick summary of my gateway activity and cluster availability so that I can understand whether an issue is specific to my gateway or broader platform availability.

**Why this priority**: A concise summary gives users useful context without duplicating the operational dashboard.
**Independent Test**: Load the page with gateway-count and cluster-health data and verify that both summaries accurately reflect the returned data.

**Acceptance Scenarios**:

1. **Given** the user owns gateways, **When** the landing page loads, **Then** the page displays the number of gateways owned by the user.
2. **Given** the user has created no gateways, **When** the landing page loads, **Then** the page displays a zero count without presenting the count as an error.
3. **Given** all relevant clusters are healthy, **When** the landing page loads, **Then** the page displays that all relevant clusters are up and running.
4. **Given** one or more relevant clusters are unavailable or degraded, **When** the landing page loads, **Then** the page displays that cluster availability is affected and identifies the affected clusters when the user is allowed to see their names.
5. **Given** cluster-health data is unavailable, **When** the landing page loads, **Then** the page displays an unknown or unavailable health state and preserves gateway-list access.

### User Story 6 - Review platform overview (Priority: P2)

As a system administrator, I want a concise platform overview on the homepage so that I can recognize broad platform conditions and open the appropriate operational dashboard.

**Why this priority**: System administrators need platform awareness, but detailed investigation belongs in dedicated dashboards.
**Independent Test**: Load the homepage for a system administrator with platform summary data and verify that the authorized platform overview and dashboard links are visible.

**Acceptance Scenarios**:

1. **Given** the authenticated user is a system administrator, **When** the homepage loads, **Then** the page displays a Platform overview section in addition to the standard homepage content.
2. **Given** platform summary data is available, **When** the system administrator views Platform overview, **Then** the section displays total gateways, total relevant clusters, gateway provisioning and failure counts, active sandbox count, and overall cluster health when authorized.
3. **Given** platform incidents or degraded services exist, **When** the system administrator views Platform overview, **Then** the section identifies the affected condition and provides a link to the relevant operational or reliability dashboard.
4. **Given** the authenticated user is not a system administrator, **When** the homepage loads, **Then** the page does not display platform-wide summaries that the user is not authorized to view.
5. **Given** platform summary data is unavailable, **When** the system administrator views Platform overview, **Then** the section displays an unavailable state without preventing access to the rest of the homepage.

## Edge Cases

- The gateway summary request fails: display an error state with Retry while keeping static or independently loaded page content available.
- The provisioning capability cannot be determined: keep the hero area available but do not expose an enabled provisioning action until capability information is known.
- Gateway provisioning is temporarily unavailable: retain the hero card, explain the temporary limitation, and provide the applicable recovery or support path.
- The gateway summary is partially unavailable: display the available count or attention items and identify the summary as incomplete.
- The changelog contains no published entries: display an empty updates state without hiding the gateway summary.
- A gateway has an unknown status: display a neutral status treatment and prevent actions that require readiness.
- The user loses access to a gateway before selecting it: display the destination's authorization or not-found response according to the existing application behavior.
- The user has a narrow viewport: stack the page sections without hiding gateway access, updates, or support contact information.
- The gateway count is unavailable: display an unavailable count state without blocking the gateway summary.
- Cluster health is partially available: display the known cluster states and identify the health summary as incomplete.
- The user cannot view cluster details: display an aggregate health state without exposing cluster names or identifiers.

## Requirements

### Functional Requirements

- **FR-001**: The authenticated user SHALL land on the Home / landing page after successful login.
- **FR-002**: The landing page SHALL display a prominent hero card for gateway provisioning.
- **FR-003**: The hero card SHALL explain the value of provisioning a gateway in friendly, plain-language content.
- **FR-004**: The hero card SHALL provide a clearly labeled Provision gateway action when the authenticated user has permission to provision a gateway.
- **FR-005**: The Provision gateway action SHALL open the existing gateway-provisioning flow.
- **FR-006**: The landing page SHALL explain the applicable next step when the authenticated user cannot provision a gateway.
- **FR-007**: The landing page SHALL display the count of gateways owned by the authenticated user.
- **FR-008**: The landing page SHALL provide a View my gateways link to the separate gateway-list page.
- **FR-009**: The landing page SHALL list accessible gateways whose status is not Running/Ready or Provisioning.
- **FR-010**: The landing page SHALL display each listed gateway's name, current status, and applicable recovery guidance.
- **FR-011**: The landing page SHALL NOT display Running/Ready or Provisioning gateways in the needs-attention list.
- **FR-012**: The landing page SHALL display an aggregate availability state for clusters relevant to the authenticated user.
- **FR-013**: The landing page SHALL distinguish between all relevant clusters being healthy, one or more relevant clusters being degraded or unavailable, and cluster-health data being unavailable.
- **FR-014**: The landing page SHALL identify affected clusters only when the authenticated user has permission to view the cluster information.
- **FR-015**: The landing page SHALL display the latest published changelog entries.
- **FR-016**: The landing page SHALL provide a link to the complete changelog when additional published entries exist.
- **FR-017**: The landing page SHALL display the configured Slack support channel and provide a link to it.
- **FR-018**: The landing page SHALL keep the hero card and gateway summary usable when the changelog, gateway count, or cluster-health data is unavailable.
- **FR-019**: The landing page SHALL provide a retry action when the gateway summary cannot be loaded.
- **FR-020**: The landing page SHALL use accessible, localized, PatternFly-consistent UI components in accordance with the web-console UI standards.
- **FR-021**: The landing page SHALL preserve the existing authorization boundary; the UI SHALL NOT infer or broaden gateway access.
- **FR-022**: The landing page SHALL NOT require the user to choose a development, test, or production environment.

### Key Entities

- **Gateway**: An accessible HyperShell gateway with a name and status.
- **Gateway count**: The number of gateways owned by the authenticated user.
- **Provisioning hero card**: The prominent homepage content that explains gateway provisioning and provides the Provision gateway action when permitted.
- **Cluster health summary**: The aggregate availability state of clusters relevant to the authenticated user, with optional affected-cluster details subject to authorization.
- **Platform overview**: A capability-gated summary for system administrators containing authorized platform-wide gateway, cluster, sandbox, and incident information with links to detailed dashboards.
- **Changelog entry**: A published product update with a publication date, title, summary, and destination for additional detail.
- **Support contact**: The configured Slack channel name and destination used for HyperShell assistance.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Every authenticated user reaches the landing page as the post-login destination.
- **SC-002**: A user with provisioning permission can identify and activate Provision gateway as the primary homepage action without navigating away from the landing page.
- **SC-003**: A user can navigate to the separate gateway-list page from the landing page in one selection.
- **SC-004**: A user can identify the number of gateways owned by the user without navigating away from the landing page.
- **SC-005**: A user can identify every accessible gateway requiring attention without navigating away from the landing page.
- **SC-006**: A user can identify whether relevant clusters are all healthy, partially unavailable, unavailable, or unknown without navigating away from the landing page.
- **SC-007**: A user can identify the support Slack channel without navigating away from the landing page.
- **SC-008**: A user can identify the latest published product update without navigating away from the landing page.
- **SC-009**: Failure of the changelog, support-contact, gateway-count, or cluster-health content does not prevent the hero card or gateway summary from being displayed when those data are available.
- **SC-010**: A system administrator can identify authorized platform-wide health and activity summaries without navigating away from the homepage.
- **SC-011**: A non-administrator cannot see platform-wide summaries without the required authorization.

## Assumptions

- The API remains the source of truth for gateway visibility, status, and authorization.
- The product team provides a configured changelog destination and Slack support destination.
- The existing application shell provides account controls and authentication state.
