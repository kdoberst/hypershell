import {
  ActionGroup,
  Button,
  Content,
  Form,
  FormHelperText,
  FormGroup,
  HelperText,
  HelperTextItem,
  MenuToggle,
  PageSection,
  Select,
  SelectOption,
  SelectList,
  TextInput,
  Title,
} from "@patternfly/react-core";
import { useState } from "react";

import { MockupShell } from "../shell/mockup-template";

function ProvisionGatewayForm({
  showValidationErrors = false,
}: {
  showValidationErrors?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Form isWidthLimited>
      <FormGroup isRequired label="Gateway name" fieldId="gateway-name">
        <TextInput
          id="gateway-name"
          name="gateway-name"
          validated={showValidationErrors ? "error" : "default"}
        />
        {showValidationErrors ? (
          <FormHelperText>
            <HelperText>
              <HelperTextItem screenReaderText="error status" variant="error">
                This field is required.
              </HelperTextItem>
            </HelperText>
          </FormHelperText>
        ) : null}
      </FormGroup>
      <FormGroup isRequired label="Cluster" fieldId="gateway-cluster">
        <Select
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          toggle={(toggleRef) => (
            <MenuToggle
              onClick={() => setIsOpen((open) => !open)}
              ref={toggleRef}
              isExpanded={isOpen}
              isFullWidth
              status={showValidationErrors ? "danger" : undefined}
            >
              Select a cluster
            </MenuToggle>
          )}
        >
          <SelectList>
            <SelectOption value="hyp0-hub">hyp0-hub</SelectOption>
            <SelectOption value="hyp0-spoke1">hyp0-spoke1</SelectOption>
          </SelectList>
        </Select>
        <FormHelperText>
          <HelperText>
            <HelperTextItem
              screenReaderText={
                showValidationErrors ? "error status" : undefined
              }
              variant={showValidationErrors ? "error" : "default"}
            >
              {showValidationErrors
                ? "This field is required."
                : "Only clusters with a connected control plane can host a gateway."}
            </HelperTextItem>
          </HelperText>
        </FormHelperText>
      </FormGroup>
      <ActionGroup>
        <Button type="submit" variant="primary">
          Provision gateway
        </Button>
        <Button type="button" variant="link">
          Cancel
        </Button>
      </ActionGroup>
    </Form>
  );
}

export function ProvisionGatewayPageSurface({
  showValidationErrors = false,
}: {
  showValidationErrors?: boolean;
}) {
  return (
    <>
      <PageSection data-page-region="header" hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">
            Provision gateway
          </Title>
          <p>Configure a new OpenShell gateway.</p>
        </Content>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <ProvisionGatewayForm showValidationErrors={showValidationErrors} />
      </PageSection>
    </>
  );
}

export function ProvisionGatewayMockup({
  showValidationErrors = false,
}: {
  showValidationErrors?: boolean;
}) {
  return (
    <MockupShell>
      <ProvisionGatewayPageSurface
        showValidationErrors={showValidationErrors}
      />
    </MockupShell>
  );
}
