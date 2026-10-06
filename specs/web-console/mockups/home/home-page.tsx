import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Content,
  Flex,
  FlexItem,
  Grid,
  GridItem,
  Icon,
  Label,
  List,
  ListItem,
  PageSection,
  Title,
} from "@patternfly/react-core";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClusterIcon,
  CubesIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  ExternalLinkAltIcon,
  HashtagIcon,
} from "@patternfly/react-icons";

import { HealthStatus } from "../common/health-status";
import { ProvisionGatewayButton } from "../common/provision-gateway-button";
import { MockupShell } from "../shell/mockup-template";
import styles from "./home-page.module.css";

type HomeState =
  "standard" | "admin" | "no-permission" | "partial" | "clear" | "cluster-down";

const attention = [
  {
    name: "research-gateway",
    detail: "Connection health is degraded",
    status: "Degraded",
  },
  { name: "team-gateway", detail: "Provisioning failed", status: "Failed" },
];

function Hero({ canProvision }: { canProvision: boolean }) {
  return (
    <Card component="section">
      <CardHeader>
        <CardTitle className="pf-v6-u-font-size-xl">
          Pick a gateway. Ship your sandboxes.
        </CardTitle>
      </CardHeader>
      <CardBody>
        <Content>
          <p className=" pf-v6-u-pb-lg">
            HyperShell runs OpenShell gateways across clusters and clouds for
            you. Choose where your workload belongs and get to a running gateway
            in just a few steps.
          </p>
        </Content>
        {canProvision ? (
          <ProvisionGatewayButton />
        ) : (
          <Button isDisabled>Provision gateway</Button>
        )}
      </CardBody>
    </Card>
  );
}

function GatewaySummary() {
  return (
    <Card component="section">
      <CardHeader>
        <CardTitle>
          <CubesIcon /> Your gateways
        </CardTitle>
      </CardHeader>
      <CardBody>
        <Flex
          alignItems={{ default: "alignItemsCenter" }}
          gap={{ default: "gapLg" }}
        >
          <FlexItem>
            <span className={styles.metric}>5</span>
          </FlexItem>
          <FlexItem>gateways owned by you</FlexItem>
        </Flex>
        <Button
          component="a"
          href="/gateways"
          icon={<ArrowRightIcon />}
          variant="link"
        >
          View my gateways
        </Button>
      </CardBody>
    </Card>
  );
}

function Attention({ clear }: { clear: boolean }) {
  return (
    <Card component="section">
      <CardHeader>
        <CardTitle>
          <Icon isInline status={clear ? "success" : "danger"}>
            {clear ? <CheckCircleIcon /> : <ExclamationCircleIcon />}
          </Icon>{" "}
          {clear ? "All gateways are healthy" : "Needs attention"}
        </CardTitle>
      </CardHeader>
      {!clear && (
        <CardBody>
          <List className={styles.list} isPlain>
            {attention.map((item) => (
              <ListItem key={item.name}>
                <div className={styles.row}>
                  <span>
                    <Button
                      component="a"
                      href={`/gateways/${item.name}/console`}
                      isInline
                      variant="link"
                    >
                      <strong>{item.name}</strong>
                    </Button>
                    <small>{item.detail}</small>
                  </span>
                  <HealthStatus label={item.status} />
                </div>
              </ListItem>
            ))}
          </List>
        </CardBody>
      )}
    </Card>
  );
}

function Clusters({ down, partial }: { down: boolean; partial: boolean }) {
  return (
    <Card component="section">
      <CardHeader>
        <CardTitle>
          <Icon
            isInline
            status={down ? "danger" : partial ? "warning" : "success"}
          >
            {down ? (
              <ExclamationCircleIcon />
            ) : partial ? (
              <ExclamationTriangleIcon />
            ) : (
              <CheckCircleIcon />
            )}
          </Icon>{" "}
          Cluster availability
        </CardTitle>
      </CardHeader>
      <CardBody>
        {down || partial ? (
          <div className={styles.row}>
            <span>
              <strong>
                {down ? "production-central" : "development-east"}
              </strong>
              <small>
                {down
                  ? "Cluster is not up and running"
                  : "Health information is incomplete"}
              </small>
            </span>
            <HealthStatus label={down ? "Unavailable" : "Degraded"} />
          </div>
        ) : (
          <Content>
            <p>All 6 clusters are up and running</p>
            <small>Your gateways are running on healthy clusters.</small>
          </Content>
        )}
      </CardBody>
    </Card>
  );
}

function PlatformOverview() {
  return (
    <Card component="section">
      <CardHeader>
        <CardTitle>
          <ClusterIcon /> Platform overview
        </CardTitle>
      </CardHeader>
      <CardBody>
        <Grid hasGutter className={styles.metrics}>
          <GridItem span={3} className={styles.metricTile}>
            <b>42</b>
            <small>gateways</small>
          </GridItem>
          <GridItem span={3} className={styles.metricTile}>
            <b>5</b>
            <Label status="info" variant="outline">
              provisioning
            </Label>
          </GridItem>
          <GridItem span={3} className={styles.metricTile}>
            <b>2</b>
            <Label status="danger" variant="outline">
              failed
            </Label>
          </GridItem>
          <GridItem span={3} className={styles.metricTile}>
            <b>128</b>
            <small>active sandboxes</small>
          </GridItem>
        </Grid>
        <p className={styles.platformHealth}>
          <Icon isInline status="danger">
            <ExclamationCircleIcon />
          </Icon>{" "}
          5 of 6 clusters healthy
        </p>
        <Flex gap={{ default: "gapMd" }}>
          <FlexItem>
            <Button
              component="a"
              href="/dashboard"
              variant="link"
              icon={<ExternalLinkAltIcon />}
            >
              Operational dashboard
            </Button>
          </FlexItem>
          <FlexItem>
            <Button
              component="a"
              href="/dashboard/reliability"
              variant="link"
              icon={<ExternalLinkAltIcon />}
            >
              Reliability dashboard
            </Button>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
}

function Support() {
  return (
    <Card component="section">
      <CardBody>
        <Flex
          alignItems={{ default: "alignItemsCenter" }}
          gap={{ default: "gapLg" }}
        >
          <FlexItem>
            <HashtagIcon className={styles.hash} />
          </FlexItem>
          <FlexItem flex={{ default: "flex_1" }}>
            <Title headingLevel="h2" size="lg">
              Talk to the team in #forum-hypershell
            </Title>
            <p>
              Onboarding, access to a gateway, questions, or something broken.
              We answer in the channel.
            </p>
          </FlexItem>
          <FlexItem>
            <Button
              component="a"
              href="https://slack.example.com/archives/forum-hypershell"
            >
              Open in Slack
            </Button>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
}

export function HomePageContent({ state = "standard" }: { state?: HomeState }) {
  return (
    <div className={styles.content}>
      <Grid hasGutter>
        <GridItem span={12}>
          <Hero canProvision={state !== "no-permission"} />
        </GridItem>
        <GridItem md={6} span={12}>
          <GatewaySummary />
        </GridItem>
        <GridItem md={6} span={12}>
          <Attention clear={state === "clear"} />
        </GridItem>
        <GridItem md={6} span={12}>
          <Clusters
            down={state === "cluster-down"}
            partial={state === "partial"}
          />
        </GridItem>
        {state === "admin" && (
          <GridItem md={6} span={12}>
            <PlatformOverview />
          </GridItem>
        )}
        <GridItem span={12}>
          <Support />
        </GridItem>
      </Grid>
    </div>
  );
}

export function HomePageSurface({ state = "standard" }: { state?: HomeState }) {
  return (
    <>
      <PageSection hasBodyWrapper={false}>
        <Content>
          <Title headingLevel="h1" size="2xl">
            Welcome to HyperShell
          </Title>
          <p>A friendly starting point for your HyperShell work.</p>
        </Content>
      </PageSection>
      <PageSection hasBodyWrapper={false} isFilled variant="secondary">
        <HomePageContent state={state} />
      </PageSection>
    </>
  );
}

export function HomePageMockup({ state = "standard" }: { state?: HomeState }) {
  return (
    <MockupShell>
      <HomePageSurface state={state} />
    </MockupShell>
  );
}
