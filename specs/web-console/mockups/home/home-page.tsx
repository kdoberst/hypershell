import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Content,
  Divider,
  Flex,
  FlexItem,
  Grid,
  GridItem,
  Icon,
  Label,
  List,
  ListItem,
  Title,
} from "@patternfly/react-core";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClusterIcon,
  ExternalLinkAltIcon,
  HashtagIcon,
  CubesIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from "@patternfly/react-icons";

import { HealthStatus } from "../common/health-status";
import { ProvisionGatewayButton } from "../common/provision-gateway-button";
import { MockupTemplate } from "../shell/mockup-template";
import styles from "./home-page.module.css";

type HomeState = "standard" | "admin" | "no-permission" | "partial" | "clear" | "cluster-down";

const attentionGateways = [
  { name: "research-gateway", status: "Degraded", detail: "Connection health is degraded" },
  { name: "team-gateway", status: "Failed", detail: "Provisioning failed" },
];

function ProvisionHero({ canProvision }: { canProvision: boolean }) {
  return (
    <Card className={styles.hero} component="section">
      <CardBody>
        <Content>
          <Title className={styles.heroTitle} headingLevel="h2">Pick a gateway. Ship your sandboxes.</Title>
          <p className={styles.heroCopy}>HyperShell runs OpenShell gateways across clusters and clouds for you. Choose where your workload belongs and get to a running gateway in just a few steps.</p>
        </Content>
        <Flex className={styles.heroActions} gap={{ default: "gapMd" }} direction={{ default: "column", md: "row" }}>
          <FlexItem>
            {canProvision ? <ProvisionGatewayButton /> : <Button isDisabled>Provision gateway</Button>}
          </FlexItem>
        </Flex>
        {!canProvision ? <><Divider className={styles.heroActions} /><Content><small>Gateway provisioning is managed by your administrator. Contact support if you need access.</small></Content></> : null}
      </CardBody>
    </Card>
  );
}

function GatewaySummary() {
  return (
    <Card component="section">
      <CardHeader><Title headingLevel="h2" size="lg"><CubesIcon /> Your gateways</Title></CardHeader>
      <CardBody>
        <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapLg" }}>
          <FlexItem><span className={styles.metric}>5</span></FlexItem>
          <FlexItem><Content><p className={styles.muted}>gateways owned by you</p></Content></FlexItem>
        </Flex>
        <Button component="a" href="/gateways" icon={<ArrowRightIcon />} variant="link">View my gateways</Button>
      </CardBody>
    </Card>
  );
}

function NeedsAttention({ isClear }: { isClear: boolean }) {
  const hasDanger = attentionGateways.some((gateway) => gateway.status === "Failed");
  const HeadingIcon = isClear ? CheckCircleIcon : hasDanger ? ExclamationCircleIcon : ExclamationTriangleIcon;
  const headingStatus = isClear ? "success" : hasDanger ? "danger" : "warning";

  return (
    <Card component="section">
      <CardHeader><Title headingLevel="h2" size="lg"><Icon isInline status={headingStatus}><HeadingIcon aria-hidden /></Icon> {isClear ? "All gateways are healthy" : "Needs attention"}</Title></CardHeader>
      {isClear ? null : (
        <CardBody>
          <List>
            {attentionGateways.map((gateway) => (
              <ListItem key={gateway.name}>
                <div className={styles.attentionItem}>
                  <span><a href={`/gateways/${gateway.name}/console`}><strong>{gateway.name}</strong></a><br /><small className={styles.muted}>{gateway.detail}</small></span>
                  <span><HealthStatus label={gateway.status} /></span>
                </div>
              </ListItem>
            ))}
          </List>
        </CardBody>
      )}
    </Card>
  );
}

function ClusterHealth({ down, partial }: { down: boolean; partial: boolean }) {
  const hasDanger = down;
  const HeadingIcon = hasDanger ? ExclamationCircleIcon : partial ? ExclamationTriangleIcon : CheckCircleIcon;
  const headingStatus = hasDanger ? "danger" : partial ? "warning" : "success";

  return (
    <Card component="section">
      <CardHeader><Title headingLevel="h2" size="lg"><Icon isInline status={headingStatus}><HeadingIcon aria-hidden /></Icon> Cluster availability</Title></CardHeader>
      <CardBody>
        {down ? (
          <List>
            <ListItem><div className={styles.attentionItem}><span><strong>production-central</strong><br /><small className={styles.muted}>Cluster is not up and running</small></span><HealthStatus label="Unavailable" /></div></ListItem>
          </List>
        ) : partial ? (
          <List>
            <ListItem><div className={styles.attentionItem}><span><strong>development-east</strong><br /><small className={styles.muted}>Health information is incomplete</small></span><HealthStatus label="Degraded" /></div></ListItem>
          </List>
        ) : (
          <Content><p>All 6 clusters are up and running</p><small className={styles.muted}>Your gateways are running on healthy clusters.</small></Content>
        )}
      </CardBody>
    </Card>
  );
}

function PlatformOverview() {
  return (
    <Card component="section">
      <CardHeader><Title headingLevel="h2" size="lg"><ClusterIcon /> Platform overview</Title></CardHeader>
      <CardBody>
        <Grid className={styles.metricGrid} hasGutter>
          <GridItem span={3}><span className={styles.tileMetric}>42</span><br /><small>gateways</small></GridItem>
          <GridItem span={3}><span className={styles.tileMetric}>5</span><br /><Label status="info" variant="outline">provisioning</Label></GridItem>
          <GridItem span={3}><span className={styles.tileMetric}>2</span><br /><Label status="danger" variant="outline">failed</Label></GridItem>
          <GridItem span={3}><span className={styles.tileMetric}>128</span><br /><small>active sandboxes</small></GridItem>
        </Grid>
        <p><Icon isInline status="danger"><ExclamationCircleIcon aria-hidden /></Icon> 5 of 6 clusters healthy</p>
        <Flex gap={{ default: "gapMd" }}>
          <FlexItem><Button component="a" href="/dashboard" variant="link" icon={<ExternalLinkAltIcon />}>Operational dashboard</Button></FlexItem>
          <FlexItem><Button component="a" href="/dashboard/reliability" variant="link" icon={<ExternalLinkAltIcon />}>Reliability dashboard</Button></FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
}

function SlackSupportCard() {
  return (
    <Card component="section">
      <CardBody>
        <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapLg" }}>
          <FlexItem><span className={styles.slackIcon}><HashtagIcon /></span></FlexItem>
          <FlexItem flex={{ default: "flex_1" }}>
            <Content>
              <Title headingLevel="h2" size="lg">Talk to the team in #forum-hypershell</Title>
              <p>Onboarding, access to a gateway, questions, or something broken. We answer in the channel.</p>
            </Content>
          </FlexItem>
          <FlexItem>
            <Button component="a" href="https://slack.example.com/archives/forum-hypershell" variant="primary">Open in Slack</Button>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
}

export function HomePageMockup({ state = "standard" }: { state?: HomeState }) {
  const isPartial = state === "partial";
  const isClusterDown = state === "cluster-down";
  return (
    <MockupTemplate contentVariant="secondary" description="A friendly starting point for your HyperShell work." showBreadcrumbs={false} title="Welcome to HyperShell">
      <div className={styles.content}>
        {isPartial ? <Alert isInline title="Some homepage information is unavailable" variant="warning">Gateway status is still available. Some cluster information may be incomplete.</Alert> : null}
        <Grid hasGutter>
          <GridItem span={12}><ProvisionHero canProvision={state !== "no-permission"} /></GridItem>
          <GridItem md={6} span={12}><GatewaySummary /></GridItem>
          <GridItem md={6} span={12}><NeedsAttention isClear={state === "clear"} /></GridItem>
          <GridItem md={6} span={12}><ClusterHealth down={isClusterDown} partial={isPartial} /></GridItem>
          {state === "admin" ? <GridItem md={6} span={12}><PlatformOverview /></GridItem> : null}
          <GridItem span={12}><SlackSupportCard /></GridItem>
        </Grid>
      </div>
    </MockupTemplate>
  );
}
