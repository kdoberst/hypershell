import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomePage, type HomePageData } from "./home-page";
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
  component: HomePage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomePage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Loaded: Story = { args: { data } };
export const PlatformRestricted: Story = {
  args: { data: { ...data, isAdmin: false } },
};
