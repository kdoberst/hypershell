import {
  ActionGroup,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  ClipboardCopy,
  Content,
  ExpandableSection,
  Form,
  FormGroup,
  Gallery,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Label,
  MenuToggle,
  PageSection,
  Popover,
  Select,
  SelectList,
  SelectOption,
  TextInput,
} from "@patternfly/react-core";
import { useState } from "react";
import { OutlinedQuestionCircleIcon } from "@patternfly/react-icons";

import awsLogo from "../../../../packages/gateway-management-ui/src/assets/aws-logo.svg";
import ibmCloudLogo from "../../../../packages/gateway-management-ui/src/assets/ibm-cloud.svg";
import { MockupTemplate } from "../shell/mockup-template";

function Choice({
  title,
  description,
  descriptionLabel,
  value,
  selected,
  icon,
  isDisabled,
  name,
  onChoose,
}: {
  title: string;
  description?: string;
  descriptionLabel?: string;
  value: string;
  selected?: boolean;
  icon?: string;
  isDisabled?: boolean;
  name: string;
  onChoose: () => void;
}) {
  const labelId = `${name}-${value}-label`;
  return (
    <Card
      isDisabled={isDisabled}
      isSelectable
      isSelected={selected}
      onClick={() => {
        if (!isDisabled) onChoose();
      }}
    >
      <CardHeader
        selectableActions={{
          isChecked: selected,
          isHidden: true,
          name,
          onChange: onChoose,
          selectableActionAriaLabelledby: labelId,
          selectableActionProps: { value },
          variant: "single",
        }}
      >
        <CardTitle>
          <span id={labelId}>{title}</span>
        </CardTitle>
      </CardHeader>
      {description ? (
        <CardBody>
          {descriptionLabel ? (
            <Label isCompact>{descriptionLabel}</Label>
          ) : null}
          {icon ? (
            <span style={{ display: "block", textAlign: "center" }}>
              <img
                alt=""
                height="40"
                src={icon}
                style={{ display: "block", margin: "0 auto 0.75rem" }}
                width="96"
              />
              {description}
            </span>
          ) : (
            <span style={{ display: "block", marginTop: "0.25rem" }}>
              {description}
            </span>
          )}
        </CardBody>
      ) : null}
    </Card>
  );
}

export function ProvisionGatewayMockup({
  showValidationErrors = false,
  showLocalDevelopment = false,
  showAdvancedOptions = false,
}: {
  showValidationErrors?: boolean;
  showLocalDevelopment?: boolean;
  showAdvancedOptions?: boolean;
}) {
  const [name, setName] = useState("");
  const [network, setNetwork] = useState<"public" | "vpn">("public");
  const [provider, setProvider] = useState<"aws" | "ibm">("ibm");
  const [localKind, setLocalKind] = useState(showLocalDevelopment);
  const [advancedExpanded, setAdvancedExpanded] = useState(showAdvancedOptions);
  const [clusterOpen, setClusterOpen] = useState(false);
  const [cluster, setCluster] = useState<string>("");
  const clusters = [
    { id: "local-kind", name: "local-kind", provider: "Local development", region: "local", version: "0.8.2" },
    { id: "ibm-us-east", name: "IBM US East", provider: "IBM Cloud", region: "us-east", version: "0.8.2" },
    { id: "ibm-eu-de", name: "IBM EU Germany", provider: "IBM Cloud", region: "eu-de", version: "0.8.1" },
    { id: "aws-us-east-1", name: "AWS US East", provider: "AWS", region: "us-east-1", version: "0.8.2" },
  ];
  const filteredClusters = clusters.filter(
    (candidate) =>
      localKind
        ? candidate.id === "local-kind"
        : candidate.provider === (provider === "ibm" ? "IBM Cloud" : "AWS") &&
          (network === "public" || candidate.provider === "AWS"),
  );
  const selectedCluster = clusters.find((candidate) => candidate.id === cluster);

  return (
    <MockupTemplate
      breadcrumbs={["OpenShell Gateways", "Provision gateway"]}
      contentVariant="secondary"
      description="Configure a new OpenShell gateway."
      showRefresh={false}
      title="Provision gateway"
    >
      <PageSection hasBodyWrapper={false} isFilled variant="secondary">
        <Form aria-label="Provision gateway" isWidthLimited>
          <FormGroup isRequired label="Gateway name" fieldId="gateway-name">
            <TextInput
              id="gateway-name"
              isRequired
              onChange={(_event, value) => setName(value)}
              value={name}
              validated={showValidationErrors && !name ? "error" : "default"}
            />
            {showValidationErrors ? (
              <FormHelperText>
                <HelperText>
                  <HelperTextItem
                    screenReaderText="error status"
                    variant="error"
                  >
                    This field is required.
                  </HelperTextItem>
                </HelperText>
              </FormHelperText>
            ) : null}
          </FormGroup>
          <FormGroup isRequired label="Network access" fieldId="network-access">
            <Gallery
              hasGutter
              minWidths={{ default: "250px", md: "300px" }}
              role="radiogroup"
            >
              {showLocalDevelopment ? (
                <Choice
                  name="placement"
                  value="local-kind"
                  selected={localKind}
                  title="Local development"
                  description="Run the gateway on the local Kind cluster."
                  onChoose={() => {
                    setLocalKind(true);
                  }}
                />
              ) : null}
              {!showLocalDevelopment ? (
                <>
                  <Choice
                    name="placement"
                    value="public"
                    selected={!localKind && network === "public"}
                    title="Public"
                    description="Accessible through a public endpoint."
                    onChoose={() => {
                      setLocalKind(false);
                      setNetwork("public");
                      setCluster("");
                    }}
                  />
                  <Choice
                    name="placement"
                    value="vpn"
                    selected={!localKind && network === "vpn"}
                    title="VPN"
                    description="For gateways that need to reach GitLab and other Red Hat internal services."
                    descriptionLabel="Red Hat VPN required"
                    onChoose={() => {
                      setLocalKind(false);
                      setNetwork("vpn");
                      setProvider("aws");
                      setCluster("");
                    }}
                  />
                </>
              ) : null}
            </Gallery>
            <FormHelperText>
              <HelperText>
                <HelperTextItem
                  screenReaderText={
                    showValidationErrors ? "error status" : undefined
                  }
                  variant={showValidationErrors ? "error" : "default"}
                >
                  {showValidationErrors && !localKind && !network
                    ? "This field is required."
                    : ""}
                </HelperTextItem>
              </HelperText>
            </FormHelperText>
          </FormGroup>
          {network && !localKind && !showLocalDevelopment ? (
            <FormGroup
              isRequired
              label="Cloud provider"
              fieldId="cloud-provider"
            >
              <Gallery
                hasGutter
                minWidths={{ default: "250px", md: "300px" }}
                role="radiogroup"
              >
                <Choice
                  name="provider"
                  value="aws"
                  selected={provider === "aws"}
                  title="Amazon Web Services"
                  description="For workloads that rely heavily on AWS services or data."
                  icon={awsLogo}
                  onChoose={() => {
                    setProvider("aws");
                    setCluster("");
                  }}
                />
                <Choice
                  name="provider"
                  value="ibm"
                  selected={provider === "ibm"}
                  title="IBM Cloud"
                  description="The default home for gateways. General-purpose workloads with no special network or data needs."
                  icon={ibmCloudLogo}
                  isDisabled={network === "vpn"}
                  onChoose={() => {
                    setProvider("ibm");
                    setCluster("");
                  }}
                />
              </Gallery>
            </FormGroup>
          ) : null}
          {(localKind || network) ? (
            <ExpandableSection
              toggleText="Advanced options"
              onToggle={(_event, expanded) => setAdvancedExpanded(expanded)}
              isExpanded={advancedExpanded}
            >
              <FormGroup
                label={
                  <span>
                    Cluster{" "}
                    <Popover
                      aria-label="Why choose a specific cluster?"
                      bodyContent="Automatic selection is recommended for most gateways. Select a specific cluster only when you need the gateway to run on that cluster."
                    >
                      <Button
                        aria-label="Why choose a specific cluster?"
                        variant="plain"
                      >
                        <OutlinedQuestionCircleIcon />
                      </Button>
                    </Popover>
                  </span>
                }
                fieldId="cluster-placement"
                fieldHelperText="Leave this set to Automatic selection to let HyperShell choose a matching cluster."
              >
                <Select
                  id="cluster-placement"
                  isOpen={clusterOpen}
                  selected={cluster || "automatic"}
                  toggle={(toggleRef) => (
                    <MenuToggle
                      ref={toggleRef}
                      aria-label="Cluster"
                      isExpanded={clusterOpen}
                      isFullWidth
                      onClick={() => setClusterOpen((open) => !open)}
                    >
                      {cluster
                        ? clusters.find((candidate) => candidate.id === cluster)?.name
                        : "Automatic selection"}
                    </MenuToggle>
                  )}
                  onSelect={(_event, value) => {
                    setCluster(value === "automatic" ? "" : String(value));
                    setClusterOpen(false);
                  }}
                >
                  <SelectList>
                    <SelectOption value="automatic">Automatic selection</SelectOption>
                    {filteredClusters.map((candidate) => (
                      <SelectOption key={candidate.id} value={candidate.id}>
                        {candidate.name} ({candidate.provider}, {candidate.region})
                      </SelectOption>
                    ))}
                  </SelectList>
                </Select>
                {selectedCluster ? (
                  <Card isPlain>
                    <CardBody>
                      <Content component="p">
                        <strong>{selectedCluster.name}</strong>
                        <br />
                        OpenShell version: {selectedCluster.version}
                        <br />
                        Provider: {selectedCluster.provider}
                        <br />
                        Region: {selectedCluster.region}
                      </Content>
                      <Content component="p">CLI command</Content>
                      <ClipboardCopy isCode isReadOnly>
                        {`openshell gateway create --name ${name || "<gateway-name>"} --cluster ${selectedCluster.id}`}
                      </ClipboardCopy>
                    </CardBody>
                  </Card>
                ) : null}
              </FormGroup>
            </ExpandableSection>
          ) : null}
          <ActionGroup>
            <Button type="submit" variant="primary">
              Provision gateway
            </Button>
            <Button type="button" variant="link">
              Cancel
            </Button>
          </ActionGroup>
        </Form>
      </PageSection>
    </MockupTemplate>
  );
}
