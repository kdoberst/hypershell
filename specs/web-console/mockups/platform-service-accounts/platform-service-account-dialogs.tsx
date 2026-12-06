import {
  Alert,
  AlertActionCloseButton,
  AlertGroup,
  Button,
  Checkbox,
  ClipboardCopy,
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  ExpandableSection,
  Form,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  List,
  ListItem,
  MenuToggle,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Stack,
  StackItem,
  TextArea,
  TextInput,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
} from "@patternfly/react-core";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import {
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  SearchIcon,
} from "@patternfly/react-icons";
import { useState } from "react";

import { appearanceForStatus, HealthStatus } from "../common/health-status";
import { CommandBlock } from "../gateways/gateway-mockup-support";
import {
  ciEnvironmentCommand,
  fleetBotHiddenGatewayCount,
  hsctlLoginCommand,
  mockClientSecret,
  soleOwnerGateways,
  warningGateways,
  type AccountGateway,
  type PlatformServiceAccount,
  type PlatformServiceAccountStatus,
} from "./platform-service-accounts.fixtures";

export type PlatformServiceAccountModal =
  | "create"
  | "create-invalid"
  | "create-error"
  | "secret"
  | "secret-leave"
  | "edit"
  | "edit-invalid"
  | "regenerate"
  | "regenerate-secret"
  | "disable"
  | "delete"
  | "delete-warning"
  | "delete-blocked"
  | "add-owner"
  | "remove-owner";

export type PlatformServiceAccountToast = "deleted" | "enabled";

/*
 * Platform service account `degraded` is not a health warning: it means a
 * requested disable or enable is still converging. So it shows as the shared
 * `updating` progress treatment with an "Applying change" label.
 */
const statusDisplay: Record<
  PlatformServiceAccountStatus,
  { label: string; vocabulary: string }
> = {
  provisioning: { label: "Provisioning", vocabulary: "provisioning" },
  ready: { label: "Ready", vocabulary: "ready" },
  degraded: { label: "Applying change", vocabulary: "updating" },
  disabled: { label: "Disabled", vocabulary: "disabled" },
  deleting: { label: "Deleting", vocabulary: "deleting" },
};

export function PlatformServiceAccountStatusLabel({
  status,
}: {
  status: PlatformServiceAccountStatus;
}) {
  const { label, vocabulary } = statusDisplay[status];
  return (
    <HealthStatus appearance={appearanceForStatus(vocabulary)} label={label} />
  );
}

export function hiddenGatewaysText(count: number) {
  return `Also has access to ${count} other ${
    count === 1 ? "gateway" : "gateways"
  } you can't view.`;
}

export const costCenterHelp =
  "Groups the costs of every gateway this account owns in cost reports. 1 to 64 characters: letters, digits, '.', '_', and '-'.";

type FieldError = { value: string; message: string };

/* Limits match the API: name 1-128 characters (trimmed) and unique ignoring
 * case, description up to 1024 characters, cost center pattern above. */
function AccountFields({
  account,
  costCenterError,
  nameError,
}: {
  account?: PlatformServiceAccount;
  costCenterError?: FieldError;
  nameError?: FieldError;
}) {
  return (
    <>
      <FormGroup fieldId="psa-name" isRequired label="Name">
        <TextInput
          id="psa-name"
          isRequired
          validated={nameError ? "error" : "default"}
          value={nameError?.value ?? account?.name ?? ""}
        />
        <FormHelperText>
          <HelperText>
            {nameError ? (
              <HelperTextItem variant="error">
                {nameError.message}
              </HelperTextItem>
            ) : (
              <HelperTextItem>
                Up to 128 characters. Must be unique across platform service
                accounts.
              </HelperTextItem>
            )}
          </HelperText>
        </FormHelperText>
      </FormGroup>
      <FormGroup fieldId="psa-description" label="Description (optional)">
        <TextArea
          id="psa-description"
          rows={2}
          value={account?.description ?? ""}
        />
        <FormHelperText>
          <HelperText>
            <HelperTextItem>Up to 1024 characters.</HelperTextItem>
          </HelperText>
        </FormHelperText>
      </FormGroup>
      <FormGroup fieldId="psa-cost-center" label="Cost center (optional)">
        <TextInput
          id="psa-cost-center"
          validated={costCenterError ? "error" : "default"}
          value={costCenterError?.value ?? account?.costCenter ?? ""}
        />
        <FormHelperText>
          <HelperText>
            {costCenterError ? (
              <HelperTextItem variant="error">
                {costCenterError.message}
              </HelperTextItem>
            ) : (
              <HelperTextItem>{costCenterHelp}</HelperTextItem>
            )}
          </HelperText>
        </FormHelperText>
      </FormGroup>
    </>
  );
}

const duplicateNameError = (name: string): FieldError => ({
  value: name,
  message: `A platform service account named ${name} already exists. Names are compared without regard to case.`,
});

const costCenterFormatError: FieldError = {
  value: "cc 1042/eu",
  message:
    "Use only letters, digits, '.', '_', and '-'. Spaces and '/' aren't allowed.",
};

function CreateDialog({
  onClose,
  variant,
}: {
  onClose: () => void;
  variant: "initial" | "invalid" | "api-error";
}) {
  const invalid = variant === "invalid";
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader
        description="Create an automation identity that belongs to the platform, not to one gateway."
        title="Create platform service account"
      />
      <ModalBody>
        <Stack hasGutter>
          {invalid ? (
            <StackItem>
              <Alert isInline title="Fix 2 fields to continue" variant="danger">
                <List>
                  <ListItem>
                    <Button
                      component="a"
                      href="#psa-name"
                      isInline
                      variant="link"
                    >
                      Name
                    </Button>
                    : the name is already used
                  </ListItem>
                  <ListItem>
                    <Button
                      component="a"
                      href="#psa-cost-center"
                      isInline
                      variant="link"
                    >
                      Cost center
                    </Button>
                    : the format isn&apos;t valid
                  </ListItem>
                </List>
              </Alert>
            </StackItem>
          ) : null}
          {variant === "api-error" ? (
            <StackItem>
              <Alert
                isInline
                title="The service account could not be created"
                variant="danger"
              >
                The identity provider did not respond. Nothing was created and
                your entries are kept. Try again.
              </Alert>
            </StackItem>
          ) : null}
          <StackItem>
            <Form id="create-psa-form">
              <AccountFields
                account={
                  variant === "api-error"
                    ? {
                        id: "",
                        name: "release-bot",
                        description: "Tags and publishes nightly builds",
                        costCenter: "cc-2000",
                        status: "provisioning",
                        owners: [],
                        created: "",
                        createdBy: "",
                        clientId: "",
                      }
                    : undefined
                }
                costCenterError={invalid ? costCenterFormatError : undefined}
                nameError={
                  invalid ? duplicateNameError("fleet-bot") : undefined
                }
              />
            </Form>
          </StackItem>
          <StackItem>
            <Alert
              isInline
              isPlain
              title="What this account can do"
              variant="info"
            >
              <List>
                <ListItem>
                  It can provision gateways, and it owns the gateways it
                  provisions.
                </ListItem>
                <ListItem>
                  It can&apos;t access any existing gateway until a gateway
                  owner or admin grants it access.
                </ListItem>
                <ListItem>
                  You become its first owner. Owners manage the account but get
                  no access to its gateways.
                </ListItem>
              </List>
            </Alert>
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button form="create-psa-form" variant="primary">
          {variant === "api-error"
            ? "Try again"
            : "Create platform service account"}
        </Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function SecretField() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <Stack>
      <StackItem>
        <TextInputGroup isPlain={false}>
          <TextInputGroupMain
            aria-label="Client secret"
            readOnly
            type={isRevealed ? "text" : "password"}
            value={mockClientSecret}
          />
          <TextInputGroupUtilities>
            <Button
              aria-label={
                isRevealed ? "Hide client secret" : "Show client secret"
              }
              icon={isRevealed ? <EyeSlashIcon /> : <EyeIcon />}
              onClick={() => setIsRevealed((revealed) => !revealed)}
              variant="plain"
            />
            <Button
              aria-label="Copy client secret"
              icon={<CopyIcon />}
              onClick={() => setCopied(true)}
              variant="plain"
            />
          </TextInputGroupUtilities>
        </TextInputGroup>
      </StackItem>
      {copied ? (
        <StackItem>
          <HelperText isLiveRegion>
            <HelperTextItem variant="success">
              Client secret copied
            </HelperTextItem>
          </HelperText>
        </StackItem>
      ) : null}
    </Stack>
  );
}

function SecretDialog({
  account,
  onClose,
  regenerated = false,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
  regenerated?: boolean;
}) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [isLoginExpanded, setIsLoginExpanded] = useState(true);
  const [isCiExpanded, setIsCiExpanded] = useState(false);
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.large}>
      <ModalHeader
        title={
          regenerated
            ? `New client secret for ${account.name}`
            : `${account.name} created`
        }
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            <Alert
              isInline
              title="Save the client secret now"
              variant="warning"
            >
              HyperShell can&apos;t show this secret again. Store it in your
              organization&apos;s secret manager before you close this dialog.
              {regenerated ? " The previous secret has stopped working." : null}
            </Alert>
          </StackItem>
          <StackItem>
            <DescriptionList isCompact>
              <DescriptionListGroup>
                <DescriptionListTerm>Client ID</DescriptionListTerm>
                <DescriptionListDescription>
                  <ClipboardCopy
                    clickTip="Copied"
                    hoverTip="Copy client ID"
                    isCode
                    isReadOnly
                  >
                    {account.clientId}
                  </ClipboardCopy>
                </DescriptionListDescription>
              </DescriptionListGroup>
              <DescriptionListGroup>
                <DescriptionListTerm>Client secret</DescriptionListTerm>
                <DescriptionListDescription>
                  <SecretField />
                </DescriptionListDescription>
              </DescriptionListGroup>
            </DescriptionList>
          </StackItem>
          <StackItem>
            <ExpandableSection
              isExpanded={isLoginExpanded}
              onToggle={(_event, expanded) => setIsLoginExpanded(expanded)}
              toggleText="Log in with hsctl"
              toggleWrapper="h3"
            >
              <Stack hasGutter>
                <StackItem>
                  <Content component="p">
                    Save the secret to a file only you can read, then log in.
                    hsctl refuses a secret passed directly on the command line.
                  </Content>
                </StackItem>
                <StackItem>
                  <CommandBlock
                    copyAriaLabel={`Copy hsctl login command for ${account.name}`}
                    copyText={hsctlLoginCommand(account.clientId)}
                  />
                </StackItem>
              </Stack>
            </ExpandableSection>
          </StackItem>
          <StackItem>
            <ExpandableSection
              isExpanded={isCiExpanded}
              onToggle={(_event, expanded) => setIsCiExpanded(expanded)}
              toggleText="Use in a CI job"
              toggleWrapper="h3"
            >
              <Stack hasGutter>
                <StackItem>
                  <Content component="p">
                    Set these variables from your CI secret store. Each hsctl
                    command then logs in by itself and saves nothing to disk.
                  </Content>
                </StackItem>
                <StackItem>
                  <CommandBlock
                    copyAriaLabel={`Copy CI environment for ${account.name}`}
                    copyText={ciEnvironmentCommand(account.clientId)}
                  />
                </StackItem>
              </Stack>
            </ExpandableSection>
          </StackItem>
          <StackItem>
            <Checkbox
              id="psa-secret-acknowledged"
              isChecked={acknowledged}
              label="I saved the client secret. I understand it can't be shown again."
              onChange={(_event, checked) => setAcknowledged(checked)}
            />
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose} variant="primary">
          Done
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function LeaveSecretDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title="Leave without saving the client secret?"
        titleIconVariant="warning"
      />
      <ModalBody>
        HyperShell can&apos;t show the secret for {account.name} again. If you
        didn&apos;t save it, you&apos;ll need to regenerate the secret, which
        stops the current one from working.
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose} variant="primary">
          Go back to the secret
        </Button>
        <Button isDanger onClick={onClose} variant="link">
          Leave without saving
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function EditDialog({
  account,
  invalid = false,
  onClose,
}: {
  account: PlatformServiceAccount;
  invalid?: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader title={`Edit ${account.name}`} />
      <ModalBody>
        <Stack hasGutter>
          {invalid ? (
            <StackItem>
              <Alert isInline title="Fix 1 field to save" variant="danger">
                <List>
                  <ListItem>
                    <Button
                      component="a"
                      href="#psa-name"
                      isInline
                      variant="link"
                    >
                      Name
                    </Button>
                    : the name is already used. Nothing was changed.
                  </ListItem>
                </List>
              </Alert>
            </StackItem>
          ) : null}
          <StackItem>
            <Form id="edit-psa-form">
              <AccountFields
                account={account}
                nameError={
                  invalid ? duplicateNameError("Release-Pipeline") : undefined
                }
              />
            </Form>
          </StackItem>
          <StackItem>
            <Alert
              isInline
              title="Cost center changes apply from now on"
              variant="info"
            >
              Costs already reported stay under the previous cost center.
            </Alert>
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button form="edit-psa-form" variant="primary">
          Save changes
        </Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function RegenerateDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title={`Regenerate the client secret for ${account.name}?`}
        titleIconVariant="warning"
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            The current secret stops working immediately. There&apos;s no
            overlap period, so anything that uses it, such as CI jobs, fails
            until you update it with the new secret.
          </StackItem>
          <StackItem>
            The client ID, owners, and gateway access don&apos;t change. Tokens
            issued in the last 5 minutes keep working until they expire.
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button variant="danger">Regenerate secret</Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function DisableDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={`Disable ${account.name}?`} />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {account.name} can&apos;t get new tokens while it&apos;s disabled.
            Tokens issued in the last 5 minutes keep working on gateways until
            they expire.
          </StackItem>
          <StackItem>
            Its gateways keep running. Its owners, gateway access, and client
            secret stay as they are, so you can enable it again at any time
            without a new secret.
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button variant="primary">Disable service account</Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function GatewayRoleTable({
  gateways,
  label,
}: {
  gateways: AccountGateway[];
  label: string;
}) {
  return (
    <Table aria-label={label} variant="compact">
      <Thead>
        <Tr>
          <Th>Gateway</Th>
          <Th>Role</Th>
        </Tr>
      </Thead>
      <Tbody>
        {gateways.map((gateway) => (
          <Tr key={gateway.name}>
            <Td dataLabel="Gateway">{gateway.name}</Td>
            <Td dataLabel="Role">{gateway.role}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}

function DeleteDialog({
  account,
  onClose,
  variant,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
  variant: "plain" | "warning";
}) {
  const total = warningGateways.length + fleetBotHiddenGatewayCount;
  return (
    <Modal
      isOpen
      onClose={onClose}
      variant={variant === "warning" ? ModalVariant.medium : ModalVariant.small}
    >
      <ModalHeader
        title={`Delete ${account.name}?`}
        titleIconVariant="warning"
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            This permanently deletes {account.name} and its client secret.
            Anything that uses it stops working. This can&apos;t be undone.
          </StackItem>
          {variant === "warning" ? (
            <>
              <StackItem>
                <Alert
                  isInline
                  title={`${account.name} will lose access to ${total} gateways`}
                  variant="warning"
                >
                  Its access is removed from every gateway below. The gateways
                  themselves and their other users aren&apos;t affected.
                </Alert>
              </StackItem>
              <StackItem>
                <GatewayRoleTable
                  gateways={warningGateways}
                  label={`Gateways ${account.name} will lose access to`}
                />
              </StackItem>
              <StackItem>
                <Content component="p">
                  {hiddenGatewaysText(fleetBotHiddenGatewayCount)}
                </Content>
              </StackItem>
            </>
          ) : null}
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button variant="danger">Delete service account</Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function DeleteBlockedDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader
        title={`${account.name} can't be deleted yet`}
        titleIconVariant="warning"
      />
      <ModalBody>
        <Stack hasGutter>
          <StackItem>
            {account.name} is the only owner of {soleOwnerGateways.length + 1}{" "}
            gateways. Deleting it would leave them with no owner.
          </StackItem>
          <StackItem>
            <GatewayRoleTable
              gateways={soleOwnerGateways}
              label={`Gateways ${account.name} is the only owner of`}
            />
          </StackItem>
          <StackItem>
            <Content component="p">
              The other one is a gateway you can&apos;t view.
            </Content>
          </StackItem>
          <StackItem>
            <Alert isInline title="To delete this account" variant="info">
              <List>
                <ListItem>
                  Add another owner to each gateway, or delete the gateway.
                </ListItem>
                <ListItem>
                  For a gateway you can&apos;t view or don&apos;t own, ask a
                  platform admin to add an owner.
                </ListItem>
              </List>
            </Alert>
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button onClick={onClose} variant="primary">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function AddOwnerDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={`Add an owner to ${account.name}`} />
      <ModalBody>
        <Form id="add-owner-form">
          <FormGroup fieldId="psa-owner-search" isRequired label="Person">
            <MenuToggle isFullWidth variant="typeahead">
              <TextInputGroup isPlain>
                <TextInputGroupMain
                  aria-autocomplete="list"
                  aria-label="Find people"
                  autoComplete="off"
                  icon={<SearchIcon />}
                  id="psa-owner-search"
                  placeholder="Find people"
                  role="combobox"
                  value=""
                />
              </TextInputGroup>
            </MenuToggle>
            <FormHelperText>
              <HelperText>
                <HelperTextItem>
                  Owners can edit, regenerate the secret, disable, and delete
                  this account. Owning it gives no access to its gateways.
                  Service accounts can&apos;t be owners.
                </HelperTextItem>
              </HelperText>
            </FormHelperText>
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button form="add-owner-form" isDisabled variant="primary">
          Add owner
        </Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function RemoveOwnerDialog({
  account,
  onClose,
}: {
  account: PlatformServiceAccount;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader
        title={`Remove Lee Okafor as an owner of ${account.name}?`}
      />
      <ModalBody>
        Lee Okafor will no longer be able to manage {account.name}. The account
        itself and its gateway access don&apos;t change.
      </ModalBody>
      <ModalFooter>
        <Button variant="primary">Remove owner</Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}

export function PlatformServiceAccountDialog({
  account,
  modal,
  onClose,
}: {
  account: PlatformServiceAccount;
  modal: PlatformServiceAccountModal;
  onClose: () => void;
}) {
  switch (modal) {
    case "create":
      return <CreateDialog onClose={onClose} variant="initial" />;
    case "create-invalid":
      return <CreateDialog onClose={onClose} variant="invalid" />;
    case "create-error":
      return <CreateDialog onClose={onClose} variant="api-error" />;
    case "secret":
      return <SecretDialog account={account} onClose={onClose} />;
    case "secret-leave":
      return <LeaveSecretDialog account={account} onClose={onClose} />;
    case "edit":
      return <EditDialog account={account} onClose={onClose} />;
    case "edit-invalid":
      return <EditDialog account={account} invalid onClose={onClose} />;
    case "regenerate":
      return <RegenerateDialog account={account} onClose={onClose} />;
    case "regenerate-secret":
      return <SecretDialog account={account} onClose={onClose} regenerated />;
    case "disable":
      return <DisableDialog account={account} onClose={onClose} />;
    case "delete":
      return (
        <DeleteDialog account={account} onClose={onClose} variant="plain" />
      );
    case "delete-warning":
      return (
        <DeleteDialog account={account} onClose={onClose} variant="warning" />
      );
    case "delete-blocked":
      return <DeleteBlockedDialog account={account} onClose={onClose} />;
    case "add-owner":
      return <AddOwnerDialog account={account} onClose={onClose} />;
    case "remove-owner":
      return <RemoveOwnerDialog account={account} onClose={onClose} />;
  }
}

export function PlatformServiceAccountToasts({
  toast,
}: {
  toast?: PlatformServiceAccountToast;
}) {
  const [isVisible, setIsVisible] = useState(true);
  if (!toast || !isVisible) {
    return <AlertGroup isLiveRegion isToast />;
  }
  return (
    <AlertGroup isLiveRegion isToast>
      <Alert
        actionClose={
          <AlertActionCloseButton onClose={() => setIsVisible(false)} />
        }
        timeout={8000}
        title={
          toast === "deleted"
            ? "nightly-eval-runner deleted"
            : "payments-ci enabled"
        }
        variant="success"
      >
        {toast === "deleted"
          ? "Its client secret and gateway access were removed."
          : "It can get tokens again with its existing client secret."}
      </Alert>
    </AlertGroup>
  );
}
