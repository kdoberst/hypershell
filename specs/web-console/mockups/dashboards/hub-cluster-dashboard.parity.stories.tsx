import type { Meta, StoryObj } from "@storybook/react-vite";
import { HubClusterDashboardPageSurface } from "./hub-cluster-dashboard";
const meta = {
  title: "Parity/Dashboards/Provisioning",
  component: HubClusterDashboardPageSurface,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HubClusterDashboardPageSurface>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
