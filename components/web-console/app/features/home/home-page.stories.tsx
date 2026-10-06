import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page } from "@patternfly/react-core";
import { HomePageSurface, type HomePageData } from "./home-page";
const data: HomePageData = {
  isAdmin: true,
  failedSources: [],
  gateways: [
    {
      id: "research-gateway",
      name: "research-gateway",
      clusterId: "cluster-1",
      namespace: "research",
      releaseId: "release-1",
      status: "degraded",
    },
    {
      id: "team-gateway",
      name: "team-gateway",
      clusterId: "cluster-1",
      namespace: "team",
      releaseId: "release-1",
      phase: "Failed",
      status: "Provisioning failed",
    },
    {
      id: "docs-gateway",
      name: "docs-gateway",
      clusterId: "cluster-1",
      namespace: "docs",
      releaseId: "release-1",
      status: "healthy",
    },
    {
      id: "payments-gateway",
      name: "payments-gateway",
      clusterId: "cluster-1",
      namespace: "payments",
      releaseId: "release-1",
      status: "healthy",
    },
    {
      id: "support-gateway",
      name: "support-gateway",
      clusterId: "cluster-1",
      namespace: "support",
      releaseId: "release-1",
      status: "healthy",
    },
  ],
  metrics: [
    {
      id: "gateway-metrics",
      value: "42",
      status: { provisioning: 5, failed: 2 },
    },
    { id: "managed-clusters", value: "6" },
    { id: "sandboxes", value: "128" },
  ],
};
const meta = {
  title: "Production/Homepage",
  component: HomePageSurface,
  decorators: [
    (Story) => (
      <Page isContentFilled>
        <Story />
      </Page>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomePageSurface>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Loaded: Story = { args: { data } };
export const PlatformRestricted: Story = {
  args: { data: { ...data, isAdmin: false } },
};
