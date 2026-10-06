import type { Meta, StoryObj } from "@storybook/react-vite";

import { ProvisionGatewayPageSurface } from "./provision-gateway-page-surface";

const meta = {
  title: "Parity/Gateways/Provision gateway",
  component: ProvisionGatewayPageSurface,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ProvisionGatewayPageSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
