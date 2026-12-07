import {
  Button,
  Checkbox,
  Form,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  MenuToggle,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Radio,
  Select,
  SelectList,
  SelectOption,
  Stack,
  StackItem,
  TextInputGroup,
  TextInputGroupMain,
  ToggleGroup,
  ToggleGroupItem,
} from "@patternfly/react-core";
import { SearchIcon } from "@patternfly/react-icons";
import { useEffect, useState } from "react";

import {
  accounts,
  docsPreviewBot,
  fleetBot,
  nightlyEvalRunner,
  otherTeamsAccounts,
  paymentsCi,
  releasePipeline,
} from "../platform-service-accounts/platform-service-accounts.fixtures";

/*
 * Grant access dialog for the gateway User access tab. One entry point for
 * people and platform service accounts (#1253).
 *
 * Finding an account: the caller can list only the platform service accounts
 * they own (or all of them as a platform admin). To grant another team's
 * account, they paste its client ID. A pasted client ID is resolved by the
 * gateway access lookup (#1262), which returns the account's ID, name, status,
 * and whether it already has access to this gateway. The grant request sends
 * the `id` from that lookup (or from the owned-accounts list) as
 * `service_account_id`; the UI never derives it from the client ID.
 */
export type GrantAccessState =
  | "person"
  | "service-account-search"
  | "service-account-selected"
  | "service-account-pasted"
  | "service-account-pasted-unavailable"
  | "service-account-not-found";

const otherTeamAccount = otherTeamsAccounts[0] ?? accounts[0];
/* Another team's account that already has User access to this gateway. */
const otherTeamGrantedAccount = otherTeamsAccounts[1] ?? accounts[0];
const unknownClientId = "hs-psa-8Kq2WzRt5YbN";

type AccountOption = {
  clientId: string;
  description: string;
  isDisabled: boolean;
  name: string;
};

const ownedAccountOptions: AccountOption[] = [
  {
    clientId: releasePipeline.clientId,
    description: releasePipeline.clientId,
    isDisabled: false,
    name: releasePipeline.name,
  },
  {
    clientId: nightlyEvalRunner.clientId,
    description: nightlyEvalRunner.clientId,
    isDisabled: false,
    name: nightlyEvalRunner.name,
  },
  {
    clientId: fleetBot.clientId,
    description: "Already has access to this gateway (Admin)",
    isDisabled: true,
    name: fleetBot.name,
  },
  {
    clientId: paymentsCi.clientId,
    description: "Disabled - enable it before granting access",
    isDisabled: true,
    name: paymentsCi.name,
  },
  {
    clientId: docsPreviewBot.clientId,
    description: "Provisioning - grant access when it is ready",
    isDisabled: true,
    name: docsPreviewBot.name,
  },
];

/* Matches production AddUsersDialog: labeled directory search, no intro. */
function PersonFields() {
  return (
    <StackItem>
      <FormGroup
        fieldId="gateway-access-directory"
        label="Search the identity directory"
      >
        <MenuToggle isFullWidth variant="typeahead">
          <TextInputGroup isPlain>
            <TextInputGroupMain
              autoComplete="off"
              aria-autocomplete="list"
              aria-label="Search the identity directory"
              icon={<SearchIcon />}
              id="gateway-access-directory"
              placeholder="Find people..."
              role="combobox"
              value=""
            />
          </TextInputGroup>
        </MenuToggle>
      </FormGroup>
    </StackItem>
  );
}

/* Production role descriptions (access-role.ts). */
const roleOptions = [
  {
    description: "Read-only access to the gateway.",
    label: "User",
    value: "user",
  },
  {
    description: "Manage the gateway and grant admin or user access.",
    label: "Admin",
    value: "admin",
  },
  {
    description:
      "Full control, including deleting the gateway and assigning other owners.",
    label: "Owner",
    value: "owner",
  },
];

function ServiceAccountFields({ state }: { state: GrantAccessState }) {
  const [isOpen, setIsOpen] = useState(false);
  // Open the search story's menu after mount so it anchors to the field.
  useEffect(() => {
    if (state !== "service-account-search") return undefined;
    const timer = window.setTimeout(() => setIsOpen(true), 300);
    return () => window.clearTimeout(timer);
  }, [state]);
  const value =
    state === "service-account-selected"
      ? releasePipeline.name
      : state === "service-account-pasted"
        ? otherTeamAccount.clientId
        : state === "service-account-pasted-unavailable"
          ? otherTeamGrantedAccount.clientId
          : state === "service-account-not-found"
            ? unknownClientId
            : "";
  const isNotFound = state === "service-account-not-found";

  return (
    <>
      <StackItem>
        <FormGroup
          fieldId="grant-service-account"
          label="Find a platform service account"
        >
          <Select
            id="grant-service-account-select"
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            onSelect={() => setIsOpen(false)}
            toggle={(toggleRef) => (
              <MenuToggle
                isExpanded={isOpen}
                isFullWidth
                onClick={() => setIsOpen((open) => !open)}
                ref={toggleRef}
                status={
                  isNotFound
                    ? "danger"
                    : state === "service-account-pasted-unavailable"
                      ? "warning"
                      : undefined
                }
                variant="typeahead"
              >
                <TextInputGroup isPlain>
                  <TextInputGroupMain
                    autoComplete="off"
                    aria-autocomplete="list"
                    aria-label="Find a platform service account"
                    icon={<SearchIcon />}
                    id="grant-service-account"
                    onClick={() => setIsOpen(true)}
                    placeholder="Find by name or paste a client ID"
                    role="combobox"
                    value={value}
                  />
                </TextInputGroup>
              </MenuToggle>
            )}
          >
            <SelectList aria-label="Platform service accounts you own">
              {ownedAccountOptions.map((option) => (
                <SelectOption
                  description={option.description}
                  isDisabled={option.isDisabled}
                  key={option.clientId}
                  value={option.clientId}
                >
                  {option.name}
                </SelectOption>
              ))}
            </SelectList>
          </Select>
          <FormHelperText>
            <HelperText>
              {state === "service-account-selected" ? (
                <HelperTextItem>
                  Client ID {releasePipeline.clientId}
                </HelperTextItem>
              ) : state === "service-account-pasted" ? (
                <HelperTextItem variant="success">
                  Found {otherTeamAccount.name}
                </HelperTextItem>
              ) : state === "service-account-pasted-unavailable" ? (
                <HelperTextItem variant="warning">
                  Found {otherTeamGrantedAccount.name}. It already has access to
                  this gateway (User). To change its role, use the access list.
                </HelperTextItem>
              ) : isNotFound ? (
                <HelperTextItem variant="error">
                  No platform service account has the client ID{" "}
                  {unknownClientId}. Check the ID with the account&apos;s owner.
                </HelperTextItem>
              ) : (
                <HelperTextItem>
                  Only accounts you own are listed. To add another team&apos;s
                  account, paste its client ID.
                </HelperTextItem>
              )}
            </HelperText>
          </FormHelperText>
        </FormGroup>
      </StackItem>
    </>
  );
}

export function GrantAccessDialog({
  onClose,
  state: initialState,
}: {
  onClose: () => void;
  state: GrantAccessState;
}) {
  const [subjectType, setSubjectType] = useState<"person" | "service-account">(
    initialState === "person" ? "person" : "service-account",
  );
  const state: GrantAccessState =
    subjectType === "person"
      ? "person"
      : initialState === "person"
        ? "service-account-search"
        : initialState;
  const isServiceAccount = subjectType === "service-account";
  // Like production, the role picker appears once someone is selected.
  const canGrant =
    state === "service-account-selected" || state === "service-account-pasted";

  return (
    <Modal isOpen onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title="Grant access" />
      <ModalBody>
        <Form>
          <Stack hasGutter>
            <StackItem>
              <ToggleGroup aria-label="Grant access to">
                <ToggleGroupItem
                  buttonId="grant-access-person"
                  isSelected={!isServiceAccount}
                  onChange={() => setSubjectType("person")}
                  text="Person"
                />
                <ToggleGroupItem
                  buttonId="grant-access-service-account"
                  isSelected={isServiceAccount}
                  onChange={() => setSubjectType("service-account")}
                  text="Platform service account"
                />
              </ToggleGroup>
            </StackItem>
            {isServiceAccount ? (
              <ServiceAccountFields key={state} state={state} />
            ) : (
              <PersonFields />
            )}
            {canGrant ? (
              <StackItem>
                <FormGroup label="Select a gateway role" role="radiogroup">
                  <Stack hasGutter>
                    {roleOptions.map((option) => (
                      <StackItem key={option.value}>
                        <Radio
                          description={option.description}
                          id={`grant-access-role-${option.value}`}
                          isChecked={option.value === "user"}
                          label={option.label}
                          name="grant-access-role"
                          value={option.value}
                        />
                      </StackItem>
                    ))}
                  </Stack>
                </FormGroup>
              </StackItem>
            ) : null}
            <StackItem>
              <Checkbox
                id="grant-access-default-workspace"
                isChecked
                label={
                  isServiceAccount
                    ? "Automatically add this account to the default workspace"
                    : "Automatically add this user to the default workspace"
                }
              />
              <FormHelperText>
                <HelperText>
                  <HelperTextItem>
                    The default workspace is shared with other gateway users.
                  </HelperTextItem>
                </HelperText>
              </FormHelperText>
            </StackItem>
          </Stack>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button isDisabled={!canGrant} variant="primary">
          Grant access
        </Button>
        <Button onClick={onClose} variant="link">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
}
