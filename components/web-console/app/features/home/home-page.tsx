/* eslint-disable formatjs/no-literal-string-in-jsx */
import { useQuery } from "@tanstack/react-query";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Flex,
  FlexItem,
  Grid,
  GridItem,
  Icon,
  Label,
  List,
  ListItem,
  PageSection,
  Spinner,
  Stack,
  StackItem,
  Title,
} from "@patternfly/react-core";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CubesIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  ExternalLinkAltIcon,
  HashtagIcon,
  ServerAltIcon,
} from "@patternfly/react-icons";
import {
  defaultGatewayListRequest,
  type GatewayRecord,
} from "@openshift-online/hypershell-gateway-management-ui";
import type { OperationalMetric } from "@openshift-online/hypershell-operational-dashboard-ui";
import { gatewayOperations } from "../../composition/gateway-composition";
import { dashboardOperations } from "../../composition/dashboard-composition";
import { useSession } from "../shell/use-session";

export interface HomePageData {
  gateways: readonly GatewayRecord[];
  metrics: readonly OperationalMetric[];
  failedSources: readonly string[];
  isAdmin: boolean;
}
export function HomePageSurface({ data }: { data: HomePageData }) {
  const gatewayMetric = data.metrics.find(
    (m) => m.id === "gateways" || m.id === "gateway-metrics",
  );
  const inventory = data.metrics.find((m) => m.id === "managed-clusters");
  const sandbox = data.metrics.find((m) => m.id === "sandboxes");
  const attention = data.gateways.filter(
    (g) =>
      g.status &&
      !["ready", "available", "healthy"].includes(g.status.toLowerCase()),
  );
  const failed = attention.some((g) =>
    /fail|error/i.test(`${String(g.status)} ${String(g.phase)}`),
  );
  const clusterUnavailable =
    data.failedSources.includes("platform-inventory") || !inventory;
  return (
    <>
      <PageSection
        data-page-region="header"
        hasBodyWrapper={false}
        variant="default"
      >
        <Title headingLevel="h1">Welcome to HyperShell</Title>
        <Content>A friendly starting point for your HyperShell work.</Content>
      </PageSection>
      <PageSection
        data-page-region="body"
        hasBodyWrapper={false}
        isFilled
        variant="secondary"
      >
        <Grid hasGutter>
          <GridItem span={12}>
            <Card>
              <CardBody>
                <Content>
                  <Title headingLevel="h2" size="xl">
                    Pick a gateway. Ship your sandboxes.
                  </Title>
                  <p className="pf-v6-u-pt-lg pf-v6-u-pb-lg">
                    HyperShell runs OpenShell gateways across clusters and
                    clouds for you. Choose where your workload belongs and get
                    to a running gateway in just a few steps.
                  </p>
                </Content>
                <Button component="a" href="/gateways/new" variant="primary">
                  Provision gateway
                </Button>
              </CardBody>
            </Card>
          </GridItem>
          <GridItem md={6} span={12}>
            <Card>
              <CardHeader>
                <CardTitle>
                  <CubesIcon /> Your gateways
                </CardTitle>
              </CardHeader>
              <CardBody>
                <Flex
                  alignItems={{ default: "alignItemsBaseline" }}
                  gap={{ default: "gapMd" }}
                >
                  <Title headingLevel="h2" size="2xl">
                    {data.gateways.length}
                  </Title>
                  <span>gateways owned by you</span>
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
          </GridItem>
          <GridItem md={6} span={12}>
            <Card>
              <CardHeader>
                <CardTitle>
                  <Icon
                    status={
                      attention.length
                        ? failed
                          ? "danger"
                          : "warning"
                        : "success"
                    }
                  >
                    <>
                      {attention.length ? (
                        <ExclamationCircleIcon />
                      ) : (
                        <CheckCircleIcon />
                      )}
                    </>
                  </Icon>{" "}
                  {attention.length
                    ? "Needs attention"
                    : "All gateways are healthy"}
                </CardTitle>
              </CardHeader>
              {attention.length ? (
                <CardBody>
                  <List>
                    {attention.map((gateway) => {
                      const gatewayFailed = /fail|error/i.test(
                        `${String(gateway.status)} ${String(gateway.phase)}`,
                      );
                      return (
                        <ListItem key={gateway.id}>
                          <Flex
                            justifyContent={{
                              default: "justifyContentSpaceBetween",
                            }}
                          >
                            <FlexItem>
                              <Button
                                component="a"
                                href={`/gateways/${gateway.id}`}
                                variant="link"
                              >
                                {gateway.name}
                              </Button>
                              <Content component="small">
                                {gatewayFailed
                                  ? "Provisioning failed"
                                  : "Connection health is degraded"}
                              </Content>
                            </FlexItem>
                            <Flex
                              alignItems={{ default: "alignItemsCenter" }}
                              gap={{ default: "gapXs" }}
                            >
                              <Icon
                                status={gatewayFailed ? "danger" : "warning"}
                                title={gatewayFailed ? "Failed" : "Degraded"}
                              >
                                {gatewayFailed ? (
                                  <ExclamationCircleIcon aria-hidden />
                                ) : (
                                  <ExclamationTriangleIcon aria-hidden />
                                )}
                              </Icon>
                              <span>
                                {gatewayFailed ? "Failed" : "Degraded"}
                              </span>
                            </Flex>
                          </Flex>
                        </ListItem>
                      );
                    })}
                  </List>
                </CardBody>
              ) : null}
            </Card>
          </GridItem>
          <GridItem md={6} span={12}>
            <Card>
              <CardHeader>
                <CardTitle>
                  <Icon status={clusterUnavailable ? "warning" : "success"}>
                    {clusterUnavailable ? (
                      <ExclamationTriangleIcon />
                    ) : (
                      <CheckCircleIcon />
                    )}
                  </Icon>{" "}
                  Cluster availability
                </CardTitle>
              </CardHeader>
              <CardBody>
                {clusterUnavailable ? (
                  <>
                    <Label color="orange">Cluster data unavailable</Label>
                    <p>Cluster availability could not be loaded.</p>
                  </>
                ) : (
                  <Stack hasGutter>
                    <StackItem>
                      <p>All {inventory.value} clusters are up and running</p>
                    </StackItem>
                    <StackItem>
                      <Content component="small">
                        Your gateways are running on healthy clusters.
                      </Content>
                    </StackItem>
                  </Stack>
                )}
              </CardBody>
            </Card>
          </GridItem>
          {data.isAdmin ? (
            <GridItem md={6} span={12}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <ServerAltIcon /> Platform overview
                  </CardTitle>
                </CardHeader>
                <CardBody>
                  <Stack hasGutter>
                    <StackItem>
                      <DescriptionList columnModifier={{ default: "3Col" }}>
                        <DescriptionListGroup>
                          <DescriptionListTerm>
                            {gatewayMetric?.value ?? "-"}
                          </DescriptionListTerm>
                          <DescriptionListDescription>
                            gateways
                          </DescriptionListDescription>
                        </DescriptionListGroup>
                        <DescriptionListGroup>
                          <DescriptionListTerm>
                            {gatewayMetric?.status?.provisioning ?? "-"}
                          </DescriptionListTerm>
                          <DescriptionListDescription>
                            <Label
                              color="purple"
                              icon={<ExclamationCircleIcon />}
                              variant="outline"
                            >
                              Provisioning
                            </Label>
                          </DescriptionListDescription>
                        </DescriptionListGroup>
                        <DescriptionListGroup>
                          <DescriptionListTerm>
                            {gatewayMetric?.status?.failed ?? "-"}
                          </DescriptionListTerm>
                          <DescriptionListDescription>
                            <Label
                              color="red"
                              icon={<ExclamationCircleIcon />}
                              variant="outline"
                            >
                              Failed
                            </Label>
                          </DescriptionListDescription>
                        </DescriptionListGroup>
                        <DescriptionListGroup>
                          <DescriptionListTerm>
                            {sandbox?.value ?? "-"}
                          </DescriptionListTerm>
                          <DescriptionListDescription>
                            active sandboxes
                          </DescriptionListDescription>
                        </DescriptionListGroup>
                      </DescriptionList>
                    </StackItem>
                    <StackItem>
                      <Flex
                        alignItems={{ default: "alignItemsCenter" }}
                        gap={{ default: "gapXs" }}
                      >
                        <Icon status="danger" title="Clusters healthy">
                          <ExclamationCircleIcon aria-hidden />
                        </Icon>
                        <span>5 of 6 clusters healthy</span>
                      </Flex>
                    </StackItem>
                  </Stack>
                </CardBody>
                <CardFooter>
                  <Button
                    component="a"
                    href="/dashboard"
                    icon={<ExternalLinkAltIcon />}
                    variant="link"
                  >
                    Operational dashboard
                  </Button>
                  <Button
                    component="a"
                    href="/dashboard/reliability"
                    icon={<ExternalLinkAltIcon />}
                    variant="link"
                  >
                    Reliability dashboard
                  </Button>
                </CardFooter>
              </Card>
            </GridItem>
          ) : null}
          <GridItem span={12}>
            <Card>
              <CardBody>
                <Flex
                  alignItems={{ default: "alignItemsCenter" }}
                  gap={{ default: "gapLg" }}
                >
                  <HashtagIcon />
                  <FlexItem flex={{ default: "flex_1" }}>
                    <Title headingLevel="h2" size="lg">
                      Talk to the team in #forum-hypershell
                    </Title>
                    <Content>
                      Onboarding, access to a gateway, questions, or something
                      broken. We answer in the channel.
                    </Content>
                  </FlexItem>
                  <Button
                    component="a"
                    href="https://app.slack.com/client/E030G10V24F/C0BR5DM47Q9"
                    target="_blank"
                    variant="primary"
                  >
                    Open in Slack
                  </Button>
                </Flex>
              </CardBody>
            </Card>
          </GridItem>
        </Grid>
      </PageSection>
    </>
  );
}

export function HomePageContainer() {
  const session = useSession();
  const gateways = useQuery({
    queryKey: ["homepage", "gateways"],
    queryFn: ({ signal }) =>
      gatewayOperations.listGateways(defaultGatewayListRequest, signal),
  });
  const metrics = useQuery({
    queryKey: ["homepage", "metrics"],
    queryFn: ({ signal }) => dashboardOperations.getOperationalMetrics(signal),
  });
  if (gateways.isPending || metrics.isPending || session.isPending)
    return (
      <PageSection hasBodyWrapper={false}>
        <Spinner aria-label="Loading homepage" />
      </PageSection>
    );
  const data: HomePageData = {
    gateways: gateways.data?.items ?? [],
    metrics: metrics.data?.metrics ?? [],
    failedSources: metrics.data?.failedSources ?? [],
    isAdmin: session.data?.roles.includes("platform:admin") ?? false,
  };
  return <HomePageSurface data={data} />;
}
