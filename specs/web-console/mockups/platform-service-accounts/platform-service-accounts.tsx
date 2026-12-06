import "@patternfly/react-core/dist/styles/base.css";

import {
  Alert,
  AlertActionLink,
  Button,
  Content,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  EmptyStateVariant,
  Flex,
  FlexItem,
  MenuToggle,
  PageSection,
  Pagination,
  SearchInput,
  Select,
  SelectList,
  SelectOption,
  Spinner,
  Stack,
  StackItem,
  Title,
  Toolbar,
  ToolbarContent,
  ToolbarFilter,
  ToolbarGroup,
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
  type IAction,
} from "@patternfly/react-table";
import { LockIcon } from "@patternfly/react-icons";
import { useState } from "react";

import { storyLinkProps } from "../common/story-links";
import { ResourceRefreshButton } from "../gateways/gateway-mockup-support";
import { MockupShell } from "../shell/mockup-template";
import {
  PlatformServiceAccountDialog,
  PlatformServiceAccountStatusLabel,
  PlatformServiceAccountToasts,
  type PlatformServiceAccountModal,
  type PlatformServiceAccountToast,
} from "./platform-service-account-dialogs";
import {
  accounts,
  fleetBot,
  newAccount,
  nightlyEvalRunner,
  otherTeamsAccounts,
  psaStories,
  releasePipeline,
  type PlatformServiceAccount,
} from "./platform-service-accounts.fixtures";

export type PlatformServiceAccountsState =
  | "loaded"
  | "admin"
  | "empty"
  | "filtered-empty"
  | "loading"
  | "error"
  | "no-access";

/* Which mock account each dialog opens for, so every state reads naturally. */
function accountForModal(
  modal: PlatformServiceAccountModal,
): PlatformServiceAccount {
  switch (modal) {
    case "secret":
    case "secret-leave":
      return newAccount;
    case "delete":
      return nightlyEvalRunner;
    case "delete-warning":
      return releasePipeline;
    default:
      return fleetBot;
  }
}

/* Mock gateway relationships drive which delete dialog an account gets. */
function deleteModalFor(
  account: PlatformServiceAccount,
): PlatformServiceAccountModal {
  if (account.name === "fleet-bot") return "delete-blocked";
  if (account.name === "nightly-eval-runner") return "delete";
  return "delete-warning";
}

function rowActions(
  account: PlatformServiceAccount,
  open: (
    modal: PlatformServiceAccountModal,
    account: PlatformServiceAccount,
  ) => void,
): IAction[] {
  const isProvisioning = account.status === "provisioning";
  return [
    { title: "Edit", onClick: () => open("edit", account) },
    {
      title: "Manage owners",
      onClick: () => {
        window.top?.location.assign(storyLinkProps(psaStories.owners).href);
      },
    },
    {
      title: "Regenerate secret",
      isAriaDisabled: isProvisioning,
      description: isProvisioning
        ? "Available when provisioning finishes."
        : undefined,
      onClick: () => open("regenerate", account),
    },
    account.status === "disabled" || account.pendingChange === "disable"
      ? { title: "Enable", onClick: () => undefined }
      : {
          title: "Disable",
          isAriaDisabled: isProvisioning,
          onClick: () => open("disable", account),
        },
    { isSeparator: true },
    {
      title: "Delete",
      isDanger: true,
      onClick: () => open(deleteModalFor(account), account),
    },
  ];
}

function ListPagination({
  itemCount,
  variant,
}: {
  itemCount: number;
  variant: "top" | "bottom";
}) {
  return (
    <Pagination
      isCompact={variant === "top"}
      itemCount={itemCount}
      page={1}
      perPage={20}
      perPageOptions={[
        { title: "10", value: 10 },
        { title: "20", value: 20 },
        { title: "50", value: 50 },
        { title: "100", value: 100 },
      ]}
      variant={variant}
    />
  );
}

function ListToolbar({
  filtered = false,
  isPlatformAdmin = false,
  itemCount,
  onCreate,
}: {
  filtered?: boolean;
  isPlatformAdmin?: boolean;
  itemCount: number;
  onCreate: () => void;
}) {
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [statusFilters, setStatusFilters] = useState<string[]>(
    filtered ? ["Disabled"] : [],
  );
  const [costCenter, setCostCenter] = useState(filtered ? "cc-9999" : "");

  return (
    <Toolbar
      clearAllFilters={() => {
        setStatusFilters([]);
        setCostCenter("");
      }}
    >
      <ToolbarContent rowWrap={{ default: "wrap", lg: "nowrap" }}>
        <ToolbarGroup variant="filter-group">
          <ToolbarItem>
            <SearchInput
              aria-label="Filter platform service accounts by name"
              placeholder="Filter by name"
            />
          </ToolbarItem>
          <ToolbarFilter
            categoryName="Status"
            deleteLabel={(_category, label) =>
              setStatusFilters((current) =>
                current.filter((value) => value !== label),
              )
            }
            deleteLabelGroup={() => setStatusFilters([])}
            labels={statusFilters}
          >
            <Select
              isOpen={isStatusOpen}
              onOpenChange={setIsStatusOpen}
              onSelect={(_event, value) => {
                const label = String(value);
                setStatusFilters((current) =>
                  current.includes(label)
                    ? current.filter((item) => item !== label)
                    : [...current, label],
                );
              }}
              role="menu"
              selected={statusFilters}
              toggle={(toggleRef) => (
                <MenuToggle
                  badge={
                    statusFilters.length ? (
                      <Content component="small">
                        {statusFilters.length}
                      </Content>
                    ) : undefined
                  }
                  isExpanded={isStatusOpen}
                  onClick={() => setIsStatusOpen((open) => !open)}
                  ref={toggleRef}
                >
                  Status
                </MenuToggle>
              )}
            >
              <SelectList>
                {[
                  "Ready",
                  "Provisioning",
                  "Applying change",
                  "Disabled",
                  "Deleting",
                ].map((status) => (
                  <SelectOption
                    hasCheckbox
                    isSelected={statusFilters.includes(status)}
                    key={status}
                    value={status}
                  >
                    {status}
                  </SelectOption>
                ))}
              </SelectList>
            </Select>
          </ToolbarFilter>
          <ToolbarFilter
            categoryName="Cost center"
            deleteLabel={() => setCostCenter("")}
            labels={costCenter ? [costCenter] : []}
          >
            <SearchInput
              aria-label="Filter by exact cost center"
              onChange={(_event, value) => setCostCenter(value)}
              onClear={() => setCostCenter("")}
              placeholder="Cost center"
              value={costCenter}
            />
          </ToolbarFilter>
        </ToolbarGroup>
        <ToolbarItem>
          <Button onClick={onCreate} variant="primary">
            Create platform service account
          </Button>
        </ToolbarItem>
        <ToolbarItem align={{ default: "alignEnd" }} variant="pagination">
          <ListPagination itemCount={itemCount} variant="top" />
        </ToolbarItem>
      </ToolbarContent>
      <ToolbarContent>
        <ToolbarItem>
          <Content component="small">
            {isPlatformAdmin
              ? `Showing all ${itemCount} platform service accounts. As a platform admin you can see and manage every account.`
              : `Showing the ${itemCount} platform service accounts you own.`}
          </Content>
        </ToolbarItem>
      </ToolbarContent>
    </Toolbar>
  );
}

function AccountsTable({
  isPlatformAdmin,
  open,
  rows,
}: {
  isPlatformAdmin: boolean;
  open: (
    modal: PlatformServiceAccountModal,
    account: PlatformServiceAccount,
  ) => void;
  rows: PlatformServiceAccount[];
}) {
  const onSort = () => undefined;
  const createdSort = {
    index: isPlatformAdmin ? 4 : 3,
    direction: "desc" as const,
  };
  return (
    <Table aria-label="Platform service accounts" variant="compact">
      <Thead>
        <Tr>
          <Th sort={{ columnIndex: 0, onSort, sortBy: {} }} width={30}>
            Name
          </Th>
          <Th sort={{ columnIndex: 1, onSort, sortBy: {} }} width={15}>
            Status
          </Th>
          <Th width={15}>Cost center</Th>
          {isPlatformAdmin ? <Th width={20}>Owners</Th> : null}
          <Th
            sort={{
              columnIndex: isPlatformAdmin ? 4 : 3,
              onSort,
              sortBy: createdSort,
            }}
            width={15}
          >
            Created
          </Th>
          <Th screenReaderText="Actions" />
        </Tr>
      </Thead>
      <Tbody>
        {rows.map((account) => (
          <Tr key={account.id}>
            <Td dataLabel="Name">
              <Stack>
                <StackItem>
                  <Button
                    component="a"
                    {...storyLinkProps(psaStories.details)}
                    isInline
                    variant="link"
                  >
                    {account.name}
                  </Button>
                </StackItem>
                {account.description ? (
                  <StackItem>
                    <Content component="small">{account.description}</Content>
                  </StackItem>
                ) : null}
              </Stack>
            </Td>
            <Td dataLabel="Status">
              <PlatformServiceAccountStatusLabel status={account.status} />
            </Td>
            <Td dataLabel="Cost center">{account.costCenter ?? "Not set"}</Td>
            {isPlatformAdmin ? (
              <Td dataLabel="Owners">{account.owners.join(", ")}</Td>
            ) : null}
            <Td dataLabel="Created">{account.created}</Td>
            <Td isActionCell modifier="fitContent">
              <ActionsColumn
                items={rowActions(account, open)}
                popperProps={{ position: "right" }}
                rowData={{ "aria-label": `Actions for ${account.name}` }}
              />
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

function NoAccess() {
  return (
    <EmptyState
      headingLevel="h1"
      icon={LockIcon}
      titleText="You don't have access to platform service accounts"
    >
      <EmptyStateBody>
        Platform service accounts are available to people who can provision
        gateways and to platform admins. Ask a platform admin if you need
        automation that works across gateways. For automation on one gateway,
        use that gateway&apos;s service accounts.
      </EmptyStateBody>
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button component="a" href="/gateways" variant="primary">
            Go to gateways
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    </EmptyState>
  );
}

function ListBody({
  isPlatformAdmin,
  onCreate,
  open,
  state,
}: {
  isPlatformAdmin: boolean;
  onCreate: () => void;
  open: (
    modal: PlatformServiceAccountModal,
    account: PlatformServiceAccount,
  ) => void;
  state: PlatformServiceAccountsState;
}) {
  if (state === "loading") {
    return (
      <EmptyState
        headingLevel="h2"
        icon={() => <Spinner aria-label="Loading platform service accounts" />}
        titleText="Loading platform service accounts"
        variant={EmptyStateVariant.sm}
      />
    );
  }
  if (state === "error") {
    return (
      <Alert
        actionLinks={<AlertActionLink>Try again</AlertActionLink>}
        isInline
        title="Platform service accounts could not be loaded"
        variant="danger"
      >
        The HyperShell API did not respond. Your accounts are not affected. Try
        again in a moment.
      </Alert>
    );
  }
  if (state === "empty") {
    return (
      <EmptyState
        headingLevel="h2"
        titleText="No platform service accounts"
        variant={EmptyStateVariant.sm}
      >
        <EmptyStateBody>
          Create a platform service account when automation such as a CI
          pipeline needs to provision gateways or work across several gateways.
          The account belongs to the platform, so it keeps working when people
          change teams.
        </EmptyStateBody>
        <EmptyStateFooter>
          <EmptyStateActions>
            <Button onClick={onCreate} variant="primary">
              Create platform service account
            </Button>
          </EmptyStateActions>
        </EmptyStateFooter>
      </EmptyState>
    );
  }

  const rows = isPlatformAdmin
    ? [...accounts, ...otherTeamsAccounts]
    : accounts;
  const filtered = state === "filtered-empty";
  return (
    <Stack hasGutter>
      <StackItem>
        <ListToolbar
          filtered={filtered}
          isPlatformAdmin={isPlatformAdmin}
          itemCount={filtered ? 0 : rows.length}
          onCreate={onCreate}
        />
      </StackItem>
      <StackItem>
        {filtered ? (
          <EmptyState
            headingLevel="h2"
            titleText="No matching platform service accounts"
            variant={EmptyStateVariant.sm}
          >
            <EmptyStateBody>
              No accounts match the status and cost center filters. Cost center
              matches the exact value.
            </EmptyStateBody>
            <EmptyStateFooter>
              <EmptyStateActions>
                <Button variant="link">Clear all filters</Button>
              </EmptyStateActions>
            </EmptyStateFooter>
          </EmptyState>
        ) : (
          <AccountsTable
            isPlatformAdmin={isPlatformAdmin}
            open={open}
            rows={rows}
          />
        )}
      </StackItem>
      {filtered ? null : (
        <StackItem>
          <ListPagination itemCount={rows.length} variant="bottom" />
        </StackItem>
      )}
    </Stack>
  );
}

export function PlatformServiceAccountsPageSurface({
  modal: initialModal,
  state = "loaded",
  toast,
}: {
  modal?: PlatformServiceAccountModal;
  state?: PlatformServiceAccountsState;
  toast?: PlatformServiceAccountToast;
}) {
  const [dialog, setDialog] = useState<
    | { modal: PlatformServiceAccountModal; account: PlatformServiceAccount }
    | undefined
  >(
    initialModal
      ? { modal: initialModal, account: accountForModal(initialModal) }
      : undefined,
  );
  const open = (
    modal: PlatformServiceAccountModal,
    account: PlatformServiceAccount,
  ) => setDialog({ modal, account });
  const onCreate = () => open("create", newAccount);

  if (state === "no-access") {
    return (
      <PageSection hasBodyWrapper={false} isFilled>
        <NoAccess />
      </PageSection>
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
          justifyContent={{ default: "justifyContentSpaceBetween" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem>
            <Title headingLevel="h1" size="2xl">
              Platform service accounts
            </Title>
            <Content component="p">
              Automation identities that belong to the platform, not to one
              gateway. They can provision gateways and work on any gateway they
              are granted access to. For automation on a single gateway, use
              that gateway&apos;s service accounts.
            </Content>
          </FlexItem>
          <FlexItem>
            <ResourceRefreshButton
              ariaLabel="Refresh platform service accounts"
              onRefresh={() => undefined}
            />
          </FlexItem>
        </Flex>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <ListBody
          isPlatformAdmin={state === "admin"}
          onCreate={onCreate}
          open={open}
          state={state}
        />
      </PageSection>
      {dialog ? (
        <PlatformServiceAccountDialog
          account={dialog.account}
          modal={dialog.modal}
          onClose={() => setDialog(undefined)}
        />
      ) : null}
      <PlatformServiceAccountToasts toast={toast} />
    </>
  );
}

export function PlatformServiceAccountsMockup(
  props: Parameters<typeof PlatformServiceAccountsPageSurface>[0],
) {
  return (
    <MockupShell
      activeSection="platform-service-accounts"
      showPlatformServiceAccounts={props.state !== "no-access"}
    >
      <PlatformServiceAccountsPageSurface {...props} />
    </MockupShell>
  );
}
