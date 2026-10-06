import type { Meta, StoryObj } from "@storybook/react-vite";

import { GatewayListPageSurface } from "./gateway-list-page-surface";

const meta = {
  title: "Parity/Gateways/Gateway list",
  component: GatewayListPageSurface,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof GatewayListPageSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loaded: Story = { args: { state: "loaded" } };
