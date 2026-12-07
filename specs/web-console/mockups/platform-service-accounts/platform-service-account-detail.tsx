import "@patternfly/react-core/dist/styles/base.css";

import {
  Alert,
  AlertActionLink,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  ClipboardCopy,
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownList,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  EmptyStateVariant,
  Flex,
  FlexItem,
  MenuToggle,
  PageSection,
  Skeleton,
  Spinner,
  Stack,
  StackItem,
  Tab,
  TabTitleText,
  Tabs,
  Title,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from "@patternfly/react-core";
import {
  ActionsColumn,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@patternfly/react-table";
import { SearchIcon } from "@patternfly/react-icons";
import { useState } from "react";

import { storyLinkProps } from "../common/story-links";
import {
  CommandBlock,
  ResourceRefreshButton,
} from "../gateways/gateway-mockup-support";
import { MockupShell } from "../shell/mockup-template";
import {
  hiddenGatewaysText,
  PlatformServiceAccountDialog,
  PlatformServiceAccountStatusLabel,
  type PlatformServiceAccountModal,
} from "./platform-service-account-dialogs";
import {
  connection,
  currentUser,
  docsPreviewBot,
  fleetBot,
  fleetBotGateways,
  fleetBotHiddenGatewayCount,
  analyticsSync,
  hsctlLoginCommand,
  ownerUsernames,
  paymentsCi,
  psaStories,
  type PlatformServiceAccount,
} from "./platform-service-accounts.fixtures";

export type PlatformServiceAccountDetailTab = "details" | "owners" | "gateways";

export type PlatformServiceAccountDetailState =
  | "loaded"
  | "last-owner"
  | "gateways-empty"
  | "disabled"
  | "provisioning"
  | "applying-change"
  | "loading"
  | "not-found";

function accountForState(
  state: PlatformServiceAccountDetailState,
): PlatformServiceAccount {
  switch (state) {
    case "disabled":
      return paymentsCi;
    case "provisioning":
      return docsPreviewBot;
    case "applying-change":
      return analyticsSync;
    case "last-owner":
      return { ...fleetBot, owners: [currentUser] };
    default:
      return fleetBot;
  }
}

const ownerAdded: Record<string, string> = {
  "Ada Lovelace": "Dec 02, 2026",
  "Lee Okafor": "Dec 03, 2026",
  "Priya Raman": "Nov 04, 2026",
  "Marcus Lindqvist": "Oct 05, 2026",
};

function deleteModalFor(
  state: PlatformServiceAccountDetailState,
): PlatformServiceAccountModal {
  if (state === "gateways-empty") return "delete";
  if (state === "loaded" || state === "last-owner") return "delete-blocked";
  return "delete-warning";
}

function HeaderActions({
  account,
  onOpen,
  state,
}: {
  account: PlatformServiceAccount;
  onOpen: (modal: PlatformServiceAccountModal) => void;
  state: PlatformServiceAccountDetailState;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isProvisioning = account.status === "provisioning";
  return (
    <Dropdown
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      onSelect={() => setIsOpen(false)}
      popperProps={{ position: "right" }}
      shouldFocusToggleOnSelect
      toggle={(toggleRef) => (
        <MenuToggle
          isExpanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          ref={toggleRef}
        >
          Actions
        </MenuToggle>
      )}
    >
      <DropdownList>
        <DropdownItem onClick={() => onOpen("edit")}>Edit</DropdownItem>
        <DropdownItem
          description={
            isProvisioning ? "Available when provisioning finishes." : undefined
          }
          isAriaDisabled={isProvisioning}
          onClick={() => onOpen("regenerate")}
        >
          Regenerate secret
        </DropdownItem>
        {account.status === "disabled" ||
        account.pendingChange === "disable" ? (
          <DropdownItem
            description={
              account.pendingChange === "disable"
                ? "Cancels the disable that is still being applied."
                : undefined
            }
          >
            Enable
          </DropdownItem>
        ) : (
          <DropdownItem
            isAriaDisabled={isProvisioning}
            onClick={() => onOpen("disable")}
          >
            Disable
          </DropdownItem>
        )}
        <Divider component="li" />
        <DropdownItem isDanger onClick={() => onOpen(deleteModalFor(state))}>
          Delete
        </DropdownItem>
      </DropdownList>
    </Dropdown>
  );
}

function StatusAlert({ account }: { account: PlatformServiceAccount }) {
  if (account.status === "disabled") {
    return (
      <Alert
        actionLinks={<AlertActionLink>Enable</AlertActionLink>}
        isInline
        title={`${account.name} is disabled`}
        variant="info"
      >
        It can&apos;t get new tokens. Its gateway access, owners, and client
        secret are kept, so enabling it needs no new secret.
      </Alert>
    );
  }
  if (account.status === "provisioning") {
    return (
      <Alert isInline title={`Setting up ${account.name}`} variant="info">
        HyperShell is creating the account&apos;s identity. Connection details
        appear here when it&apos;s ready, usually within a minute.
      </Alert>
    );
  }
  if (account.status === "degraded") {
    const isDisabling = account.pendingChange === "disable";
    return (
      <Alert
        isInline
        title={
          isDisabling ? `Disabling ${account.name}` : `Enabling ${account.name}`
        }
        variant="info"
      >
        {isDisabling
          ? "The disable was accepted and is still being applied. It usually finishes within a minute. Until then, the account may still get new tokens."
          : "The enable was accepted and is still being applied. It usually finishes within a minute. Until then, the account may not get new tokens."}
      </Alert>
    );
  }
  return null;
}

function SectionHeader({
  description,
  refreshLabel,
  title,
}: {
  description: React.ReactNode;
  refreshLabel: string;
  title: string;
}) {
  return (
    <Flex
      alignItems={{ default: "alignItemsFlexStart" }}
      flexWrap={{ default: "nowrap" }}
      justifyContent={{ default: "justifyContentSpaceBetween" }}
    >
      <FlexItem>
        <Title headingLevel="h2" size="xl">
          {title}
        </Title>
        <Content component="p">{description}</Content>
      </FlexItem>
      <FlexItem>
        <ResourceRefreshButton
          ariaLabel={refreshLabel}
          onRefresh={() => undefined}
        />
      </FlexItem>
    </Flex>
  );
}

function DetailsTab({ account }: { account: PlatformServiceAccount }) {
  const isProvisioning = account.status === "provisioning";
  const pending = "Available when provisioning finishes";
  return (
    <Stack hasGutter>
      <StackItem>
        <Title headingLevel="h2" size="xl">
          About
        </Title>
      </StackItem>
      <StackItem>
        <DescriptionList columnModifier={{ default: "1Col", lg: "2Col" }}>
          <DescriptionListGroup>
            <DescriptionListTerm>Description</DescriptionListTerm>
            <DescriptionListDescription>
              {account.description ?? "Not set"}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Cost center</DescriptionListTerm>
            <DescriptionListDescription>
              {account.costCenter ?? "Not set"}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Status</DescriptionListTerm>
            <DescriptionListDescription>
              <PlatformServiceAccountStatusLabel status={account.status} />
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Platform role</DescriptionListTerm>
            <DescriptionListDescription>
              Can provision gateways. Gateway roles come from each
              gateway&apos;s access list.
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Created</DescriptionListTerm>
            <DescriptionListDescription>
              {account.created} by {account.createdBy}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Secret generated</DescriptionListTerm>
            <DescriptionListDescription>
              {account.secretGenerated ??
                (isProvisioning ? pending : "Unknown")}
            </DescriptionListDescription>
          </DescriptionListGroup>
        </DescriptionList>
      </StackItem>
      <StackItem>
        <Divider />
      </StackItem>
      <StackItem>
        <Title headingLevel="h2" size="xl">
          Connection
        </Title>
        <Content component="p">
          Use these values with the client secret to get short-lived tokens.
          HyperShell never stores or shows the secret after it&apos;s created.
        </Content>
      </StackItem>
      <StackItem>
        <DescriptionList isCompact>
          <DescriptionListGroup>
            <DescriptionListTerm>Client ID</DescriptionListTerm>
            <DescriptionListDescription>
              {isProvisioning ? (
                pending
              ) : (
                <ClipboardCopy
                  clickTip="Copied"
                  hoverTip="Copy client ID"
                  isCode
                  isReadOnly
                >
                  {account.clientId}
                </ClipboardCopy>
              )}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Token endpoint</DescriptionListTerm>
            <DescriptionListDescription>
              <ClipboardCopy
                clickTip="Copied"
                hoverTip="Copy token endpoint"
                isCode
                isReadOnly
              >
                {connection.tokenEndpoint}
              </ClipboardCopy>
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Management scope</DescriptionListTerm>
            <DescriptionListDescription>
              {connection.managementScope}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Token lifetime</DescriptionListTerm>
            <DescriptionListDescription>
              {connection.tokenLifetime}
            </DescriptionListDescription>
          </DescriptionListGroup>
        </DescriptionList>
      </StackItem>
      {isProvisioning ? null : (
        <StackItem>
          <Stack hasGutter>
            <StackItem>
              <Title headingLevel="h3" size="md">
                Log in with hsctl
              </Title>
            </StackItem>
            <StackItem>
              <CommandBlock
                copyAriaLabel={`Copy hsctl login command for ${account.name}`}
                copyText={hsctlLoginCommand(account.clientId)}
              />
            </StackItem>
          </Stack>
        </StackItem>
      )}
    </Stack>
  );
}

function OwnersTab({
  account,
  onOpen,
}: {
  account: PlatformServiceAccount;
  onOpen: (modal: PlatformServiceAccountModal) => void;
}) {
  const isLastOwner = account.owners.length === 1;
  return (
    <Stack hasGutter>
      <StackItem>
        <SectionHeader
          description="Owners can edit, regenerate the secret, disable, and delete this account. Owning it gives no access to its gateways. An account always keeps at least one owner."
          refreshLabel={`Refresh owners of ${account.name}`}
          title="Owners"
        />
      </StackItem>
      {isLastOwner ? (
        <StackItem>
          <Alert
            isInline
            title={`${account.owners[0]} is the only owner`}
            variant="info"
          >
            Add another owner before removing them. This keeps {account.name}{" "}
            manageable when someone changes teams.
          </Alert>
        </StackItem>
      ) : null}
      <StackItem>
        <Toolbar>
          <ToolbarContent>
            <ToolbarItem>
              <Button onClick={() => onOpen("add-owner")} variant="primary">
                Add owner
              </Button>
            </ToolbarItem>
          </ToolbarContent>
        </Toolbar>
      </StackItem>
      <StackItem>
        <Table aria-label={`Owners of ${account.name}`} variant="compact">
          <Thead>
            <Tr>
              <Th
                sort={{
                  columnIndex: 0,
                  onSort: () => undefined,
                  sortBy: { index: 0, direction: "asc" },
                }}
              >
                Name
              </Th>
              <Th
                sort={{ columnIndex: 1, onSort: () => undefined, sortBy: {} }}
              >
                User ID
              </Th>
              <Th
                sort={{ columnIndex: 2, onSort: () => undefined, sortBy: {} }}
              >
                Added
              </Th>
              <Th screenReaderText="Actions" />
            </Tr>
          </Thead>
          <Tbody>
            {account.owners.map((owner) => (
              <Tr key={owner}>
                <Td dataLabel="Name">
                  {owner === currentUser ? `${owner} (you)` : owner}
                </Td>
                <Td dataLabel="User ID">
                  {ownerUsernames[owner] ?? "Unknown"}
                </Td>
                <Td dataLabel="Added">{ownerAdded[owner] ?? "Unknown"}</Td>
                <Td isActionCell modifier="fitContent">
                  <ActionsColumn
                    items={[
                      {
                        title: "Remove owner",
                        isAriaDisabled: isLastOwner,
                        description: isLastOwner
                          ? "An account must keep at least one owner. Add another owner first."
                          : undefined,
                        onClick: () => onOpen("remove-owner"),
                      },
                    ]}
                    popperProps={{ position: "right" }}
                    rowData={{ "aria-label": `Actions for owner ${owner}` }}
                  />
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </StackItem>
    </Stack>
  );
}

function GatewaysTab({
  account,
  isEmpty,
}: {
  account: PlatformServiceAccount;
  isEmpty: boolean;
}) {
  const soleOwnerCount = fleetBotGateways.filter(
    ({ soleOwner }) => soleOwner,
  ).length;
  return (
    <Stack hasGutter>
      <StackItem>
        <SectionHeader
          description={
            <>
              Gateways this account has a role on. To grant or change its
              access, use the gateway&apos;s Manage access tab.
            </>
          }
          refreshLabel={`Refresh gateways for ${account.name}`}
          title="Gateways"
        />
      </StackItem>
      {isEmpty ? (
        <StackItem>
          <EmptyState
            headingLevel="h3"
            titleText="No gateway access yet"
            variant={EmptyStateVariant.sm}
          >
            <EmptyStateBody>
              {account.name} can provision its own gateways. To use an existing
              gateway, ask that gateway&apos;s owner or admin to grant it
              access. Gateways appear here once it has a role.
            </EmptyStateBody>
          </EmptyState>
        </StackItem>
      ) : (
        <>
          {soleOwnerCount ? (
            <StackItem>
              <Alert
                isInline
                title={`${account.name} is the only owner of ${soleOwnerCount + 1} gateways`}
                variant="info"
              >
                It can&apos;t be deleted until each of these gateways has
                another owner or is deleted. This includes 1 gateway you
                can&apos;t view.
              </Alert>
            </StackItem>
          ) : null}
          <StackItem>
            <Table
              aria-label={`Gateways ${account.name} has a role on`}
              variant="compact"
            >
              <Thead>
                <Tr>
                  <Th
                    sort={{
                      columnIndex: 0,
                      onSort: () => undefined,
                      sortBy: { index: 0, direction: "asc" },
                    }}
                  >
                    Gateway
                  </Th>
                  <Th
                    sort={{
                      columnIndex: 1,
                      onSort: () => undefined,
                      sortBy: {},
                    }}
                  >
                    Role
                  </Th>
                  <Th
                    sort={{
                      columnIndex: 2,
                      onSort: () => undefined,
                      sortBy: {},
                    }}
                  >
                    Ownership
                  </Th>
                </Tr>
              </Thead>
              <Tbody>
                {fleetBotGateways.map((gateway) => (
                  <Tr key={gateway.name}>
                    <Td dataLabel="Gateway">
                      <Button
                        component="a"
                        href={`/gateways/${gateway.name}`}
                        isInline
                        variant="link"
                      >
                        {gateway.name}
                      </Button>
                    </Td>
                    <Td dataLabel="Role">{gateway.role}</Td>
                    <Td dataLabel="Ownership">
                      {gateway.soleOwner
                        ? "Only owner"
                        : gateway.role === "Owner"
                          ? "Shared with other owners"
                          : "Not an owner"}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </StackItem>
          <StackItem>
            <Content component="p">
              {hiddenGatewaysText(fleetBotHiddenGatewayCount)} Ask a platform
              admin if you need details.
            </Content>
          </StackItem>
        </>
      )}
    </Stack>
  );
}

function NotFound() {
  return (
    <EmptyState
      headingLevel="h1"
      icon={SearchIcon}
      titleText="Platform service account not found"
    >
      <EmptyStateBody>
        It may have been deleted, or you might not be one of its owners. Only
        owners and platform admins can see a platform service account.
      </EmptyStateBody>
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button
            component="a"
            {...storyLinkProps(psaStories.list)}
            variant="primary"
          >
            Back to platform service accounts
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    </EmptyState>
  );
}

export function PlatformServiceAccountDetailPageSurface({
  modal: initialModal,
  state = "loaded",
  tab = "details",
}: {
  modal?: PlatformServiceAccountModal;
  state?: PlatformServiceAccountDetailState;
  tab?: PlatformServiceAccountDetailTab;
}) {
  const account = accountForState(state);
  const [activeTab, setActiveTab] =
    useState<PlatformServiceAccountDetailTab>(tab);
  const [modal, setModal] = useState(initialModal);

  if (state === "not-found") {
    return (
      <PageSection hasBodyWrapper={false} isFilled>
        <NotFound />
      </PageSection>
    );
  }

  if (state === "loading") {
    return (
      <>
        <PageSection hasBodyWrapper={false} variant="default">
          <Title headingLevel="h1" size="2xl">
            <Skeleton
              screenreaderText="Loading platform service account"
              width="15rem"
            />
          </Title>
        </PageSection>
        <PageSection hasBodyWrapper={false} isFilled>
          <EmptyState
            headingLevel="h2"
            icon={() => (
              <Spinner aria-label="Loading platform service account" />
            )}
            titleText="Loading platform service account"
            variant={EmptyStateVariant.sm}
          />
        </PageSection>
      </>
    );
  }

  return (
    <>
      <PageSection
        data-page-region="header"
        hasBodyWrapper={false}
        variant="default"
      >
        <Flex
          alignItems={{ default: "alignItemsFlexStart" }}
          flexWrap={{ default: "nowrap" }}
          justifyContent={{ default: "justifyContentSpaceBetween" }}
        >
          <FlexItem>
            <Flex
              alignItems={{ default: "alignItemsCenter" }}
              gap={{ default: "gapMd" }}
            >
              <FlexItem>
                <Title headingLevel="h1" size="2xl">
                  {account.name}
                </Title>
              </FlexItem>
              <FlexItem>
                <PlatformServiceAccountStatusLabel status={account.status} />
              </FlexItem>
            </Flex>
            <Content component="p">
              Platform service account. It belongs to the platform, not to one
              gateway.
            </Content>
          </FlexItem>
          <FlexItem>
            <HeaderActions account={account} onOpen={setModal} state={state} />
          </FlexItem>
        </Flex>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="default"
      >
        <Stack hasGutter>
          {["disabled", "provisioning", "degraded"].includes(account.status) ? (
            <StackItem>
              <StatusAlert account={account} />
            </StackItem>
          ) : null}
          <StackItem>
            <Tabs
              activeKey={activeTab}
              aria-label={`${account.name} sections`}
              mountOnEnter
              onSelect={(_event, key) =>
                setActiveTab(key as PlatformServiceAccountDetailTab)
              }
              unmountOnExit
            >
              <Tab
                eventKey="details"
                title={<TabTitleText>Details</TabTitleText>}
              >
                <Stack hasGutter>
                  <StackItem />
                  <StackItem>
                    <DetailsTab account={account} />
                  </StackItem>
                </Stack>
              </Tab>
              <Tab
                eventKey="owners"
                title={<TabTitleText>Owners</TabTitleText>}
              >
                <Stack hasGutter>
                  <StackItem />
                  <StackItem>
                    <OwnersTab account={account} onOpen={setModal} />
                  </StackItem>
                </Stack>
              </Tab>
              <Tab
                eventKey="gateways"
                title={<TabTitleText>Gateways</TabTitleText>}
              >
                <Stack hasGutter>
                  <StackItem />
                  <StackItem>
                    <GatewaysTab
                      account={account}
                      isEmpty={state === "gateways-empty"}
                    />
                  </StackItem>
                </Stack>
              </Tab>
            </Tabs>
          </StackItem>
        </Stack>
      </PageSection>
      {modal ? (
        <PlatformServiceAccountDialog
          account={account}
          modal={modal}
          onClose={() => setModal(undefined)}
        />
      ) : null}
    </>
  );
}

export function PlatformServiceAccountDetailMockup(
  props: Parameters<typeof PlatformServiceAccountDetailPageSurface>[0],
) {
  const account = accountForState(props.state ?? "loaded");
  return (
    <MockupShell
      activeSection="platform-service-accounts"
      breadcrumb={
        <Breadcrumb>
          <BreadcrumbItem
            render={() => (
              <Button
                component="a"
                {...storyLinkProps(psaStories.list)}
                isInline
                variant="link"
              >
                Platform service accounts
              </Button>
            )}
          />
          <BreadcrumbItem isActive>
            {props.state === "not-found"
              ? "Not found"
              : props.state === "loading"
                ? "Loading"
                : account.name}
          </BreadcrumbItem>
        </Breadcrumb>
      }
      showPlatformServiceAccounts
    >
      <PlatformServiceAccountDetailPageSurface {...props} />
    </MockupShell>
  );
}
